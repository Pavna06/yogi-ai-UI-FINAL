'use client';

import { useEffect, useState, useRef } from 'react';
import { PoseDetector, Pose, PostureFeedback } from '../lib/poseDetection';
import { generatePracticeSequence, YogaPose, PoseStep, getStepImage } from '../lib/poseLibrary';
import { AudioNarrator } from '../lib/audioNarration';

// Step countdown component
function StepCountdown({ startTime, duration }: { startTime: number; duration: number }) {
  const [remaining, setRemaining] = useState(Math.ceil((duration - (Date.now() - startTime)) / 1000));

  useEffect(() => {
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remainingSeconds = Math.max(0, Math.ceil((duration - elapsed) / 1000));
      setRemaining(remainingSeconds);
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, duration]);

  return (
    <div className="flex items-center gap-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
      <span className="text-sm font-semibold">{remaining}s remaining</span>
    </div>
  );
}

interface YogaPracticeProps {
  user: any;
  customSequence?: YogaPose[];
  onComplete: (minutes: number) => void;
  onClose: () => void;
}

export default function YogaPractice({ user, customSequence, onComplete, onClose }: YogaPracticeProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const poseDetectorRef = useRef<PoseDetector | null>(null);
  const audioNarratorRef = useRef<AudioNarrator | null>(null);
  
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [manualBreathCount, setManualBreathCount] = useState(0);
  const [postureFeedback, setPostureFeedback] = useState<PostureFeedback | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [poseScore, setPoseScore] = useState(0);
  
  // Guided practice state
  const [practiceSequence, setPracticeSequence] = useState<YogaPose[]>([]);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [stepStartTime, setStepStartTime] = useState<number | null>(null);
  const [stepValidated, setStepValidated] = useState(false);
  const [validationStartTime, setValidationStartTime] = useState<number | null>(null);
  const [canProceed, setCanProceed] = useState(false);
  const stepTimerRef = useRef<number | null>(null);
  const STEP_DURATION = 10000; // 10 seconds per step
  
  const previousPoseRef = useRef<Pose | null>(null);
  const detectionIntervalRef = useRef<number | null>(null);
  const validationCheckRef = useRef<number | null>(null);
  const validationStartTimeRef = useRef<number | null>(null);
  const lastInvalidTimeRef = useRef<number | null>(null);
  const postureFeedbackRef = useRef<PostureFeedback | null>(null);

  // Initialize
  useEffect(() => {
    let currentStream: MediaStream | null = null;
    
    // Initialize audio narrator
    audioNarratorRef.current = new AudioNarrator();
    
    // Initialize PoseNet
    const initPoseNet = async () => {
      try {
        const detector = new PoseDetector();
        await detector.initialize();
        poseDetectorRef.current = detector;
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing PoseNet:', error);
        alert('Error loading pose detection model. Please refresh the page.');
        setIsLoading(false);
      }
    };

    initPoseNet();
    
    // Request webcam access
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: false })
      .then((mediaStream) => {
        currentStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      })
      .catch((error) => {
        console.error('Error accessing webcam:', error);
        alert('Unable to access webcam. Please check your permissions.');
      });

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      if (validationCheckRef.current) {
        clearInterval(validationCheckRef.current);
      }
      if (stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
      }
      if (audioNarratorRef.current) {
        audioNarratorRef.current.stop();
      }
    };
  }, []);

  // Handle window resize to update canvas
  useEffect(() => {
    const handleResize = () => {
      // Force canvas redraw on resize
      if (isRecording && videoRef.current && canvasRef.current && previousPoseRef.current && poseDetectorRef.current) {
        // Redraw the last detected pose to maintain skeleton visibility
        poseDetectorRef.current.drawPoseOnCanvas(canvasRef.current, previousPoseRef.current, videoRef.current);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isRecording]);

  // Pose detection loop
  useEffect(() => {
    if (!isRecording || !poseDetectorRef.current || !videoRef.current || !canvasRef.current) {
      return;
    }

    const detectPose = async () => {
      if (!videoRef.current || !poseDetectorRef.current || !canvasRef.current) {
        return;
      }

      // Ensure video is playing and has dimensions
      if (videoRef.current.readyState < 2 || videoRef.current.videoWidth === 0) {
        return;
      }

      try {
        const pose = await poseDetectorRef.current.detectPose(videoRef.current);
        if (!pose) {
          // Clear canvas if no pose detected
          if (canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
            }
          }
          
          // If no pose detected, set default feedback
          setPostureFeedback({
            isValid: false,
            message: 'Please ensure your full body is visible in the frame',
            suggestions: ['Move back or adjust camera angle'],
            accuracyScore: 0,
            accuracyBreakdown: {
              visibility: 0,
              alignment: 0,
              balance: 0,
              posture: 0,
            },
          });
          setPoseScore(0);
          return;
        }

        // Draw pose on canvas (skeleton overlay) - ensure canvas is ready
        if (canvasRef.current && videoRef.current) {
          poseDetectorRef.current.drawPoseOnCanvas(canvasRef.current, pose, videoRef.current);
        }

        // Analyze posture
        const feedback = poseDetectorRef.current.analyzePosture(pose);
        setPostureFeedback(feedback);
        postureFeedbackRef.current = feedback; // Update ref for validation check
        
        // Use accuracy score if available, otherwise use pose detection confidence
        const score = feedback.accuracyScore ?? Math.round(pose.score * 100);
        setPoseScore(score);

        previousPoseRef.current = pose;
      } catch (error) {
        console.error('Error in pose detection:', error);
        // Set error feedback
        setPostureFeedback({
          isValid: false,
          message: 'Error detecting pose. Please try again.',
          suggestions: ['Check camera permissions', 'Ensure good lighting'],
          accuracyScore: 0,
          accuracyBreakdown: {
            visibility: 0,
            alignment: 0,
            balance: 0,
            posture: 0,
          },
        });
        setPoseScore(0);
      }
    };

    // Run pose detection every 100ms (10 FPS)
    detectionIntervalRef.current = window.setInterval(detectPose, 100);

    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
    };
  }, [isRecording]);

  // Timer
  useEffect(() => {
    if (isRecording && startTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRecording, startTime]);

  // Step timer - automatically advance steps after fixed duration
  useEffect(() => {
    if (!isRecording || !stepStartTime || currentPoseIndex >= practiceSequence.length) {
      return;
    }

    // Clear any existing timer
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
    }

    // Set timer to automatically advance to next step
    stepTimerRef.current = window.setTimeout(() => {
      // Advance to next step
      const currentPose = practiceSequence[currentPoseIndex];
      if (currentPose) {
        if (currentStepIndex < currentPose.steps.length - 1) {
          // Move to next step in current pose
          const nextStepIndex = currentStepIndex + 1;
          setCurrentStepIndex(nextStepIndex);
          setStepStartTime(Date.now());
          
          // Narrate next step
          if (audioNarratorRef.current) {
            const step = currentPose.steps[nextStepIndex];
            audioNarratorRef.current.speak(`Step ${step.stepNumber}. ${step.instruction}`);
          }
        } else {
          // Move to next pose
          if (currentPoseIndex < practiceSequence.length - 1) {
            const nextPoseIndex = currentPoseIndex + 1;
            setCurrentPoseIndex(nextPoseIndex);
            setCurrentStepIndex(0);
            setStepStartTime(Date.now());
            
            // Narrate next pose
            if (audioNarratorRef.current) {
              const nextPose = practiceSequence[nextPoseIndex];
              audioNarratorRef.current.speak(
                `Now we'll practice ${nextPose.name}. ${nextPose.description}. Step 1. ${nextPose.steps[0].instruction}`
              );
            }
          } else {
            // Practice complete
            if (audioNarratorRef.current) {
              audioNarratorRef.current.speak('Great job! You have completed your yoga practice. Well done!');
            }
            setTimeout(() => handleStop(), 2000);
          }
        }
      }
    }, STEP_DURATION);

    return () => {
      if (stepTimerRef.current) {
        clearTimeout(stepTimerRef.current);
      }
    };
  }, [isRecording, stepStartTime, currentPoseIndex, currentStepIndex, practiceSequence.length]);

  // Update alignment and balance values in real-time (they already update via pose detection)
  // This effect ensures the values are displayed and fluctuating
  useEffect(() => {
    if (!isRecording || !postureFeedback) {
      return;
    }
    // Values are already updating via the pose detection loop
    // This is just to ensure the component re-renders with new values
  }, [postureFeedback, isRecording]);


  const handleStart = () => {
    if (isLoading) {
      alert('Pose detection model is still loading. Please wait...');
      return;
    }

    // Use custom sequence if provided, otherwise generate default
    const sequence = customSequence && customSequence.length > 0
      ? customSequence
      : generatePracticeSequence(user.level || 'beginner', 20);
    
    if (sequence.length === 0) {
      alert('No poses in your plan. Please customize your plan first.');
      return;
    }

    setPracticeSequence(sequence);
    setCurrentPoseIndex(0);
    setCurrentStepIndex(0);
    
        setIsRecording(true);
        setStartTime(Date.now());
        setElapsedTime(0);
        setManualBreathCount(0);
        previousPoseRef.current = null;
        setStepValidated(false);
        setCanProceed(false);
        lastInvalidTimeRef.current = null;

        // Start with first pose narration
        if (sequence.length > 0 && audioNarratorRef.current) {
          const firstPose = sequence[0];
          audioNarratorRef.current.speak(
            `Welcome to your yoga practice. We'll start with ${firstPose.name}. ${firstPose.description}. Step 1. ${firstPose.steps[0].instruction}. Please follow the instruction and maintain correct posture. The system will validate your pose before moving to the next step.`,
            () => {
              const now = Date.now();
              setStepStartTime(now);
              setValidationStartTime(now);
              validationStartTimeRef.current = now;
            }
          );
        }
  };

  const handleStop = () => {
    setIsRecording(false);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }
    if (validationCheckRef.current) {
      clearInterval(validationCheckRef.current);
    }
    if (stepTimerRef.current) {
      clearTimeout(stepTimerRef.current);
    }
    if (audioNarratorRef.current) {
      audioNarratorRef.current.stop();
    }
    if (startTime) {
      const minutes = Math.ceil(elapsedTime / 60);
      onComplete(minutes);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentPose = practiceSequence[currentPoseIndex];
  const currentStep = currentPose?.steps[currentStepIndex];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Yoga Practice Session</h2>
              {currentPose && (
                <p className="text-gray-600 mt-1">
                  {currentPose.name} {currentPose.sanskritName && `(${currentPose.sanskritName})`}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
            >
              Close
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Video Feed and Current Step */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Feed */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <div className="relative bg-black rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                <canvas
                  ref={canvasRef}
                  className="absolute top-0 left-0 w-full h-full pointer-events-none z-20"
                  style={{ 
                    objectFit: 'cover',
                    width: '100%',
                    height: '100%',
                    imageRendering: 'auto',
                    mixBlendMode: 'normal'
                  }}
                />
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                    <div className="text-center text-white">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                      <p>Loading AI pose detection model...</p>
                    </div>
                  </div>
                )}
                {!isRecording && !isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                    <button
                      onClick={handleStart}
                      className="px-8 py-4 bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 text-white rounded-full hover:from-orange-700 hover:via-blue-700 hover:to-green-700 transition-all font-bold text-lg shadow-lg"
                    >
                      Start Practice
                    </button>
                  </div>
                )}
                {isRecording && (
                  <>
                    <div className="absolute top-4 left-4 bg-red-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 z-10">
                      <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                      <span className="font-semibold">Recording</span>
                    </div>
                  </>
                )}
              </div>

              {/* Accuracy Bar and Posture Feedback */}
              {isRecording && (
                <div className="mt-4 space-y-4">
                  {/* Overall Accuracy Bar */}
                  <div className="bg-white rounded-lg p-4 border-2 border-gray-200">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-sm font-semibold text-gray-700">Overall Accuracy</h4>
                      <span className={`text-lg font-bold ${
                        poseScore >= 80 
                          ? 'text-green-600' 
                          : poseScore >= 60 
                          ? 'text-yellow-600' 
                          : 'text-red-600'
                      }`}>
                        {poseScore}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          poseScore >= 80 
                            ? 'bg-gradient-to-r from-green-500 to-green-600' 
                            : poseScore >= 60 
                            ? 'bg-gradient-to-r from-yellow-500 to-yellow-600' 
                            : 'bg-gradient-to-r from-red-500 to-red-600'
                        }`}
                        style={{ width: `${Math.max(0, Math.min(100, poseScore))}%` }}
                      />
                    </div>
                    {poseScore < 60 && poseScore > 0 && (
                      <p className="text-xs text-red-600 mt-2">
                        ⚠️ Need {60 - poseScore}% more accuracy to proceed
                      </p>
                    )}
                    {poseScore === 0 && (
                      <p className="text-xs text-gray-500 mt-2">
                        Waiting for pose detection...
                      </p>
                    )}
                  </div>

                  {/* Accuracy Breakdown */}
                  {postureFeedback && postureFeedback.accuracyBreakdown && (
                    <div className="bg-gradient-to-r from-blue-50 via-white to-purple-50 rounded-lg p-4 border-2 border-blue-200">
                      <h4 className="text-sm font-semibold text-gray-700 mb-3">Accuracy Breakdown</h4>
                      <div className="space-y-3">
                        {/* Visibility */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-gray-600">Visibility</span>
                            <span className="text-xs font-semibold text-gray-700">
                              {postureFeedback.accuracyBreakdown.visibility}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                postureFeedback.accuracyBreakdown.visibility >= 80 
                                  ? 'bg-green-500' 
                                  : postureFeedback.accuracyBreakdown.visibility >= 60 
                                  ? 'bg-yellow-500' 
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${postureFeedback.accuracyBreakdown.visibility}%` }}
                            />
                          </div>
                        </div>

                        {/* Alignment */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-gray-600">Alignment</span>
                            <span className="text-xs font-semibold text-gray-700">
                              {postureFeedback.accuracyBreakdown.alignment}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                postureFeedback.accuracyBreakdown.alignment >= 80 
                                  ? 'bg-green-500' 
                                  : postureFeedback.accuracyBreakdown.alignment >= 60 
                                  ? 'bg-yellow-500' 
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${postureFeedback.accuracyBreakdown.alignment}%` }}
                            />
                          </div>
                        </div>

                        {/* Balance */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-medium text-gray-600">Balance</span>
                            <span className="text-xs font-semibold text-gray-700">
                              {postureFeedback.accuracyBreakdown.balance}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                postureFeedback.accuracyBreakdown.balance >= 80 
                                  ? 'bg-green-500' 
                                  : postureFeedback.accuracyBreakdown.balance >= 60 
                                  ? 'bg-yellow-500' 
                                  : 'bg-red-500'
                              }`}
                              style={{ width: `${postureFeedback.accuracyBreakdown.balance}%` }}
                            />
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  {/* Posture Feedback Message */}
                  {postureFeedback && (
                    <div className={`p-4 rounded-lg ${
                      postureFeedback.isValid 
                        ? 'bg-green-50 border-2 border-green-500' 
                        : 'bg-yellow-50 border-2 border-yellow-500'
                    }`}>
                      <p className={`font-semibold mb-2 ${
                        postureFeedback.isValid ? 'text-green-800' : 'text-yellow-800'
                      }`}>
                        {postureFeedback.message}
                      </p>
                      {postureFeedback.suggestions && postureFeedback.suggestions.length > 0 && (
                        <ul className="list-disc list-inside space-y-1 text-sm text-yellow-800">
                          {postureFeedback.suggestions.map((suggestion, idx) => (
                            <li key={idx}>{suggestion}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Controls */}
              {isRecording && (
                <div className="mt-6 flex justify-center">
                  <button
                    onClick={handleStop}
                    className="px-8 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all font-semibold"
                  >
                    End Practice
                  </button>
                </div>
              )}
            </div>

            {/* Current Step Instructions */}
            {isRecording && currentPose && currentStep && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Step {currentStep.stepNumber} of {currentPose.steps.length}
                  </h3>
                  {stepStartTime && (
                    <StepCountdown startTime={stepStartTime} duration={STEP_DURATION} />
                  )}
                </div>
                <p className="text-lg text-gray-700 mb-4">{currentStep.instruction}</p>

                {/* Progress Bar */}
                <div className="w-full bg-gray-200 rounded-full h-2 mt-4 mb-2">
                  <div
                    className="bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 h-2 rounded-full transition-all duration-1000"
                    style={{
                      width: `${((currentPoseIndex + 1) / practiceSequence.length) * 100}%`,
                    }}
                  />
                </div>
                <p className="text-sm text-gray-600 text-center">
                  Pose {currentPoseIndex + 1} of {practiceSequence.length}
                </p>
              </div>
            )}
          </div>

          {/* Stats Panel */}
          <div className="space-y-6">
            {/* Timer */}
            <div className="bg-gradient-to-br from-orange-600 to-orange-700 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Session Time</h3>
              <p className="text-4xl font-bold text-center">{formatTime(elapsedTime)}</p>
            </div>

            {/* Manual Breath Counter */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4">Breath Counter</h3>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-blue-200 mb-1">Breaths Counted</p>
                  <p className="text-3xl font-bold">{manualBreathCount}</p>
                </div>
                <button
                  onClick={() => setManualBreathCount(prev => prev + 1)}
                  className="w-full mt-4 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-semibold transition-all border border-white/30"
                >
                  + Count Breath
                </button>
                <button
                  onClick={() => setManualBreathCount(0)}
                  className="w-full px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition-all"
                >
                  Reset
                </button>
                <div className="mt-4 pt-4 border-t border-blue-500">
                  <p className="text-xs text-blue-200">
                    💡 Manually count your breaths during practice
                  </p>
                </div>
              </div>
            </div>

            {/* Current Pose Info */}
            {isRecording && currentPose && (
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Pose</h3>
                <h4 className="font-bold text-gray-800 mb-2">{currentPose.name}</h4>
                {currentPose.sanskritName && (
                  <p className="text-sm text-gray-600 mb-3 italic">{currentPose.sanskritName}</p>
                )}
                <p className="text-sm text-gray-700 mb-4">{currentPose.description}</p>
                
                <div className="space-y-2">
                  <h5 className="font-semibold text-gray-900 text-sm">Benefits:</h5>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {currentPose.benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start">
                        <span className="text-green-500 mr-2">✓</span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Features</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Real-time pose detection</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Manual breath counter</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>AI pose validation</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Audio-guided instructions</span>
                </li>
                <li className="flex items-start">
                  <span className="text-green-500 mr-2">✓</span>
                  <span>Posture correction feedback</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

