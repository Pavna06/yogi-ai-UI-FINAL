'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, updateStreak, updateWeeklyStats, getTodaysPlan, saveTodaysPlan, saveCustomPose, getCustomPoses, pauseStreak, resumeStreak, saveUser } from '../lib/storage';
import { getPosesByLevel, getPoseById, yogaPoses, YogaPose, generatePracticeSequence } from '../lib/poseLibrary';
import { generatePoseFromDescription } from '../lib/aiPoseGenerator';
import Link from 'next/link';
import Image from 'next/image';
import YogaPractice from './YogaPractice';

// Generate recommended plan based on level
function generateRecommendedPlan(level: 'beginner' | 'intermediate' | 'advanced', username?: string): YogaPose[] {
  const recommended: YogaPose[] = [];
  
  if (level === 'beginner') {
    // Recommended beginner sequence
    const mountain = getPoseById('mountain-pose', username);
    const catCow = getPoseById('cat-cow', username);
    const downwardDog = getPoseById('downward-dog', username);
    const child = getPoseById('child-pose', username);
    
    if (mountain) recommended.push(mountain);
    if (catCow) recommended.push(catCow);
    if (downwardDog) recommended.push(downwardDog);
    if (child) recommended.push(child);
  } else if (level === 'intermediate') {
    // Recommended intermediate sequence
    const warrior1 = getPoseById('warrior-1', username);
    const warrior2 = getPoseById('warrior-2', username);
    const tree = getPoseById('tree-pose', username);
    const bridge = getPoseById('bridge-pose', username);
    const child = getPoseById('child-pose', username);
    
    if (warrior1) recommended.push(warrior1);
    if (warrior2) recommended.push(warrior2);
    if (tree) recommended.push(tree);
    if (bridge) recommended.push(bridge);
    if (child) recommended.push(child);
  } else {
    // Recommended advanced sequence
    const warrior1 = getPoseById('warrior-1', username);
    const warrior2 = getPoseById('warrior-2', username);
    const tree = getPoseById('tree-pose', username);
    const bridge = getPoseById('bridge-pose', username);
    const child = getPoseById('child-pose', username);
    
    if (warrior1) recommended.push(warrior1);
    if (warrior2) recommended.push(warrior2);
    if (tree) recommended.push(tree);
    if (bridge) recommended.push(bridge);
    if (child) recommended.push(child);
  }
  
  return recommended;
}

export default function MainPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showWebcam, setShowWebcam] = useState(false);
  const [selectedPoseIds, setSelectedPoseIds] = useState<string[]>([]);
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [customSequence, setCustomSequence] = useState<YogaPose[]>([]);
  const [showCreateCustomPose, setShowCreateCustomPose] = useState(false);
  const [customPoseDescription, setCustomPoseDescription] = useState('');
  const [isGeneratingPose, setIsGeneratingPose] = useState(false);
  const [showPauseModal, setShowPauseModal] = useState(false);
  const [pauseDays, setPauseDays] = useState<number | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.push('/login');
      return;
    }
    // Ensure backward compatibility with existing users
    if (currentUser.streakPaused === undefined || currentUser.streakPauseEndDate === undefined) {
      currentUser.streakPaused = currentUser.streakPaused ?? false;
      currentUser.streakPauseEndDate = currentUser.streakPauseEndDate ?? null;
      saveUser(currentUser);
    }
    
    // Check if pause period has ended and auto-resume if needed
    if (currentUser.streakPaused && currentUser.streakPauseEndDate) {
      const pauseEndDate = new Date(currentUser.streakPauseEndDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      pauseEndDate.setHours(0, 0, 0, 0);
      
      if (today > pauseEndDate) {
        resumeStreak(currentUser.username);
        currentUser = getCurrentUser();
      }
    }
    
    setUser(currentUser);
    
    // Load today's plan if it exists, otherwise generate recommended plan
    const savedPlan = getTodaysPlan(currentUser.username);
    if (savedPlan && savedPlan.poseIds.length > 0) {
      const poses = savedPlan.poseIds.map(id => getPoseById(id, currentUser.username)).filter(Boolean) as YogaPose[];
      setSelectedPoseIds(savedPlan.poseIds);
      setCustomSequence(poses);
    } else {
      // Generate recommended plan based on level
      const recommendedPoses = generateRecommendedPlan(currentUser.level || 'beginner', currentUser.username);
      setSelectedPoseIds(recommendedPoses.map(p => p.id));
      setCustomSequence(recommendedPoses);
      // Save the recommended plan
      saveTodaysPlan(currentUser.username, recommendedPoses.map(p => p.id));
    }
  }, [router]);

  const handleStartPractice = () => {
    if (selectedPoseIds.length === 0) {
      alert('Please select at least one pose for your practice!');
      return;
    }
    setShowWebcam(true);
  };

  const togglePoseSelection = (poseId: string) => {
    setSelectedPoseIds(prev => {
      if (prev.includes(poseId)) {
        return prev.filter(id => id !== poseId);
      } else {
        return [...prev, poseId];
      }
    });
  };

  const handleSaveCustomPlan = () => {
    if (selectedPoseIds.length === 0) {
      alert('Please select at least one pose!');
      return;
    }
    const poses = selectedPoseIds.map(id => getPoseById(id, user?.username)).filter(Boolean) as YogaPose[];
    setCustomSequence(poses);
    if (user) {
      saveTodaysPlan(user.username, selectedPoseIds);
    }
    setIsCustomizing(false);
  };

  const handleUseRecommended = () => {
    if (user) {
      const recommended = generateRecommendedPlan(user.level || 'beginner', user.username);
      setSelectedPoseIds(recommended.map(p => p.id));
      setCustomSequence(recommended);
      saveTodaysPlan(user.username, recommended.map(p => p.id));
      setIsCustomizing(false);
    }
  };

  const handleMovePoseUp = (index: number) => {
    if (index === 0) return;
    const newSequence = [...customSequence];
    [newSequence[index - 1], newSequence[index]] = [newSequence[index], newSequence[index - 1]];
    setCustomSequence(newSequence);
    setSelectedPoseIds(newSequence.map(p => p.id));
    if (user) {
      saveTodaysPlan(user.username, newSequence.map(p => p.id));
    }
  };

  const handleMovePoseDown = (index: number) => {
    if (index === customSequence.length - 1) return;
    const newSequence = [...customSequence];
    [newSequence[index], newSequence[index + 1]] = [newSequence[index + 1], newSequence[index]];
    setCustomSequence(newSequence);
    setSelectedPoseIds(newSequence.map(p => p.id));
    if (user) {
      saveTodaysPlan(user.username, newSequence.map(p => p.id));
    }
  };

  const handleRemovePose = (index: number) => {
    const newSequence = customSequence.filter((_, i) => i !== index);
    setCustomSequence(newSequence);
    setSelectedPoseIds(newSequence.map(p => p.id));
    if (user) {
      saveTodaysPlan(user.username, newSequence.map(p => p.id));
    }
  };

  const handleCreateCustomPose = async () => {
    if (!customPoseDescription.trim()) {
      alert('Please enter a description for your custom pose!');
      return;
    }
    
    if (!user) return;
    
    setIsGeneratingPose(true);
    try {
      // Use AI to generate pose details
      const generatedPose = await generatePoseFromDescription(
        customPoseDescription,
        user.level || 'beginner'
      );
      
      // Ensure required fields are present
      if (!generatedPose.id || !generatedPose.name || !generatedPose.steps || !generatedPose.benefits) {
        throw new Error('Failed to generate complete pose information');
      }
      
      // Save custom pose
      saveCustomPose(user.username, {
        id: generatedPose.id,
        name: generatedPose.name,
        sanskritName: generatedPose.sanskritName,
        difficulty: generatedPose.difficulty || user.level || 'beginner',
        category: generatedPose.category || 'Standing',
        description: generatedPose.description || customPoseDescription,
        steps: generatedPose.steps,
        benefits: generatedPose.benefits,
        tips: generatedPose.tips || [],
      });
      
      // Add to current plan
      const newPose = getPoseById(generatedPose.id, user.username);
      if (newPose) {
        const updatedSequence = [...customSequence, newPose];
        setCustomSequence(updatedSequence);
        setSelectedPoseIds(updatedSequence.map(p => p.id));
        saveTodaysPlan(user.username, updatedSequence.map(p => p.id));
      }
      
      // Reset form
      setCustomPoseDescription('');
      setShowCreateCustomPose(false);
      alert('Custom pose created and added to your plan!');
    } catch (error) {
      console.error('Error generating custom pose:', error);
      alert('Failed to generate custom pose. Please try again with a more detailed description.');
    } finally {
      setIsGeneratingPose(false);
    }
  };

  const handlePracticeComplete = (minutes: number) => {
    // Calculate calories (rough estimate: 3-5 calories per minute for yoga)
    const calories = Math.round(minutes * 4);
    
    if (user) {
      updateStreak(user.username);
      updateWeeklyStats(user.username, calories, minutes);
      setUser(getCurrentUser());
    }
    setShowWebcam(false);
  };

  const handlePauseStreak = () => {
    if (user) {
      pauseStreak(user.username, pauseDays);
      setUser(getCurrentUser());
      setShowPauseModal(false);
      setPauseDays(null);
    }
  };

  const handleResumeStreak = () => {
    if (user) {
      resumeStreak(user.username);
      setUser(getCurrentUser());
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (showWebcam) {
    return (
      <YogaPractice
        user={user}
        customSequence={customSequence}
        onComplete={handlePracticeComplete}
        onClose={() => setShowWebcam(false)}
      />
    );
  }

  const weeklyCalories = user.weeklyStats?.caloriesBurned || 0;
  const weeklyTime = user.weeklyStats?.timeSpent || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 relative overflow-hidden">
      {/* Made in India Badge - Professional */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="bg-white px-5 py-2.5 rounded-lg shadow-lg border border-gray-200">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full flex items-center justify-center overflow-hidden border border-gray-200">
              <Image 
                src="https://flagcdn.com/w40/in.png" 
                alt="Indian Flag" 
                width={24} 
                height={24} 
                className="object-cover rounded-full"
              />
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-semibold text-gray-900 leading-tight">Made in India</span>
              <span className="text-[10px] text-blue-600 font-medium">for the World</span>
            </div>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="bg-white/95 backdrop-blur-md shadow-sm border-b border-orange-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 bg-clip-text text-transparent">
              Yogi AI
            </h1>
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="px-4 py-2 text-gray-700 hover:text-gray-900 transition-all"
              >
                Dashboard
              </Link>
              <span className="text-gray-700 font-medium">{user.username}</span>
              <button
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    localStorage.removeItem('yogi_current_user');
                    router.push('/');
                  }
                }}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Streak Card */}
          <div className={`rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition-shadow ${
            user.streakPaused 
              ? 'bg-gradient-to-br from-gray-500 to-gray-600' 
              : 'bg-gradient-to-br from-orange-600 to-orange-700'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-orange-200 text-sm font-medium">Current Streak</p>
                  {user.streakPaused && (
                    <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-semibold">
                      PAUSED
                    </span>
                  )}
                </div>
                <p className="text-4xl font-bold">{user.streak || 0}</p>
                <p className="text-orange-200 text-sm mt-1">
                  {user.streakPaused 
                    ? user.streakPauseEndDate 
                      ? `Resumes ${new Date(user.streakPauseEndDate).toLocaleDateString()}`
                      : 'Paused indefinitely'
                    : 'days in a row'
                  }
                </p>
                <div className="mt-3 flex gap-2">
                  {user.streakPaused ? (
                    <button
                      onClick={handleResumeStreak}
                      className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-all"
                    >
                      Resume Streak
                    </button>
                  ) : (
                    <button
                      onClick={() => setShowPauseModal(true)}
                      className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-semibold transition-all"
                    >
                      Pause Streak
                    </button>
                  )}
                </div>
              </div>
              <div className="text-5xl opacity-80">
                {user.streakPaused ? '⏸️' : '🔥'}
              </div>
            </div>
          </div>

          {/* Weekly Calories */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-200 text-sm font-medium mb-1">Weekly Calories</p>
                <p className="text-4xl font-bold">{weeklyCalories}</p>
                <p className="text-blue-200 text-sm mt-1">calories burned</p>
              </div>
              <div className="text-5xl opacity-80">⚡</div>
            </div>
          </div>

          {/* Weekly Time */}
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl shadow-lg p-6 text-white hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-200 text-sm font-medium mb-1">Weekly Time</p>
                <p className="text-4xl font-bold">{weeklyTime}</p>
                <p className="text-green-200 text-sm mt-1">minutes practiced</p>
              </div>
              <div className="text-5xl opacity-80">⏱️</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Today's Yoga Plan */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Today's Yoga Plan</h2>
              <button
                onClick={() => setIsCustomizing(!isCustomizing)}
                className="px-4 py-2 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all text-sm font-semibold"
              >
                {isCustomizing ? 'Cancel' : 'Customize'}
              </button>
            </div>

            {!isCustomizing ? (
              // Display current plan with reordering
              <div className="space-y-4">
                {customSequence.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No poses selected. Click Customize to create your plan.</p>
                ) : (
                  customSequence.map((pose, index) => (
                    <div
                      key={pose.id}
                      className="flex items-center p-4 bg-gradient-to-r from-orange-50 via-white to-green-50 rounded-lg border-l-4 border-orange-600 hover:shadow-md transition-shadow"
                    >
                      <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-full flex items-center justify-center font-semibold mr-4">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-800 font-medium">{pose.name}</p>
                        {pose.sanskritName && (
                          <p className="text-sm text-gray-500 italic">{pose.sanskritName}</p>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleMovePoseUp(index)}
                          disabled={index === 0}
                          className={`p-2 rounded-lg transition-all ${
                            index === 0
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                          }`}
                          title="Move up"
                        >
                          ↑
                        </button>
                        <button
                          onClick={() => handleMovePoseDown(index)}
                          disabled={index === customSequence.length - 1}
                          className={`p-2 rounded-lg transition-all ${
                            index === customSequence.length - 1
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-blue-100 text-blue-600 hover:bg-blue-200'
                          }`}
                          title="Move down"
                        >
                          ↓
                        </button>
                        <button
                          onClick={() => handleRemovePose(index)}
                          className="p-2 rounded-lg bg-red-100 text-red-600 hover:bg-red-200 transition-all"
                          title="Remove"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            ) : (
              // Customize plan interface
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-orange-50 via-white to-green-50 rounded-lg p-4 border-2 border-orange-200">
                  <p className="text-sm text-gray-700 mb-2">
                    <span className="font-semibold">Recommended Plan:</span> Based on your {user.level} level
                  </p>
                  <button
                    onClick={handleUseRecommended}
                    className="text-sm text-orange-600 hover:text-orange-700 font-semibold underline"
                  >
                    Use Recommended Plan
                  </button>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">
                      Available Poses ({user.level.charAt(0).toUpperCase() + user.level.slice(1)} Level)
                    </h3>
                    <button
                      onClick={() => setShowCreateCustomPose(true)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-all text-sm font-semibold flex items-center gap-2"
                    >
                      ✨ Create Custom Pose
                    </button>
                  </div>
                  
                  {/* Custom Pose Creation Modal */}
                  {showCreateCustomPose && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                      <div className="bg-white rounded-2xl shadow-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-4">
                          <h3 className="text-xl font-bold text-gray-900">Create Custom Pose with AI</h3>
                          <button
                            onClick={() => {
                              setShowCreateCustomPose(false);
                              setCustomPoseDescription('');
                            }}
                            className="text-gray-500 hover:text-gray-700 text-2xl"
                          >
                            ×
                          </button>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="bg-gradient-to-r from-purple-50 via-white to-pink-50 rounded-lg p-4 border-2 border-purple-200">
                            <p className="text-sm text-gray-700">
                              <span className="font-semibold">🤖 AI-Powered:</span> Describe your pose in detail, and our AI will generate structured pose information including steps, benefits, and tips!
                            </p>
                          </div>
                          
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Describe Your Custom Pose *
                            </label>
                            <textarea
                              value={customPoseDescription}
                              onChange={(e) => setCustomPoseDescription(e.target.value)}
                              placeholder="Example: A seated twist pose that involves rotating the spine while sitting cross-legged. It helps with digestion and spinal mobility. Hold for 30 seconds on each side."
                              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-600 focus:border-transparent h-32 resize-none"
                              disabled={isGeneratingPose}
                            />
                            <p className="text-xs text-gray-500 mt-1">
                              Be descriptive: mention position, movements, benefits, difficulty level, etc.
                            </p>
                          </div>
                          
                          <div className="flex gap-3">
                            <button
                              onClick={handleCreateCustomPose}
                              disabled={!customPoseDescription.trim() || isGeneratingPose}
                              className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${
                                !customPoseDescription.trim() || isGeneratingPose
                                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                  : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 shadow-lg'
                              }`}
                            >
                              {isGeneratingPose ? (
                                <span className="flex items-center justify-center gap-2">
                                  <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                                  AI is generating your pose...
                                </span>
                              ) : (
                                '✨ Generate Pose with AI'
                              )}
                            </button>
                            <button
                              onClick={() => {
                                setShowCreateCustomPose(false);
                                setCustomPoseDescription('');
                              }}
                              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-semibold"
                              disabled={isGeneratingPose}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {getPosesByLevel(user.level || 'beginner', user.username).map((pose) => {
                      const isInPlan = selectedPoseIds.includes(pose.id);
                      const isCustom = (pose as any).isCustom === true;
                      
                      return (
                        <label
                          key={pose.id}
                          className={`flex items-start p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            isInPlan
                              ? 'border-orange-500 bg-orange-50'
                              : 'border-gray-200 bg-gray-50 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isInPlan}
                            onChange={() => togglePoseSelection(pose.id)}
                            className="mt-1 mr-3 w-5 h-5 text-orange-600 focus:ring-orange-500 rounded"
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-gray-900">{pose.name}</p>
                              {isCustom && (
                                <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded font-semibold">
                                  Custom
                                </span>
                              )}
                            </div>
                            {pose.sanskritName && (
                              <p className="text-sm text-gray-500 italic">{pose.sanskritName}</p>
                            )}
                            <p className="text-sm text-gray-600 mt-1">{pose.description}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {pose.benefits.slice(0, 2).map((benefit, idx) => (
                                <span key={idx} className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                                  {benefit}
                                </span>
                              ))}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleSaveCustomPlan}
                    disabled={selectedPoseIds.length === 0}
                    className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-all ${
                      selectedPoseIds.length === 0
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-orange-600 to-green-600 text-white hover:from-orange-700 hover:to-green-700 shadow-lg'
                    }`}
                  >
                    Save Plan ({selectedPoseIds.length} pose{selectedPoseIds.length !== 1 ? 's' : ''})
                  </button>
                  <button
                    onClick={handleUseRecommended}
                    className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-semibold"
                  >
                    Reset to Recommended
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Start Practice */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Ready to Practice?</h2>
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-orange-50 via-white to-green-50 rounded-lg p-6 border-2 border-orange-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Your Practice Includes:</h3>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-center">
                    <span className="text-orange-600 mr-2">✓</span>
                    Real-time posture correction
                  </li>
                  <li className="flex items-center">
                    <span className="text-green-600 mr-2">✓</span>
                    Manual breath counter
                  </li>
                  <li className="flex items-center">
                    <span className="text-blue-600 mr-2">✓</span>
                    Personalized feedback
                  </li>
                  <li className="flex items-center">
                    <span className="text-orange-600 mr-2">✓</span>
                    Progress tracking
                  </li>
                </ul>
              </div>

              <button
                onClick={handleStartPractice}
                disabled={customSequence.length === 0}
                className={`w-full px-8 py-4 rounded-lg transition-all font-bold text-lg shadow-lg transform hover:scale-[1.02] ${
                  customSequence.length === 0
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 text-white hover:from-orange-700 hover:via-blue-700 hover:to-green-700'
                }`}
              >
                🧘 Start Today's Practice ({customSequence.length} pose{customSequence.length !== 1 ? 's' : ''})
              </button>

              <div className="text-center text-sm text-gray-600">
                <p>Level: <span className="font-semibold capitalize">{user.level}</span></p>
                {user.specializations && user.specializations.length > 0 && (
                  <p className="mt-2">
                    Focus: {user.specializations.join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Pause Streak Modal */}
      {showPauseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-900">Pause Streak</h3>
              <button
                onClick={() => {
                  setShowPauseModal(false);
                  setPauseDays(null);
                }}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="bg-gradient-to-r from-orange-50 via-white to-green-50 rounded-lg p-4 border-2 border-orange-200">
                <p className="text-sm text-gray-700">
                  <span className="font-semibold">ℹ️ Note:</span> When you pause your streak, it won't reset even if you miss practice days. You can resume it anytime or set it to automatically resume after a specific number of days.
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pause Duration (Optional)
                </label>
                <div className="space-y-2">
                  <label className="flex items-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-orange-300 transition-all">
                    <input
                      type="radio"
                      name="pauseDuration"
                      value="indefinite"
                      checked={pauseDays === null}
                      onChange={() => setPauseDays(null)}
                      className="mr-3 text-orange-600 focus:ring-orange-500"
                    />
                    <div>
                      <span className="font-semibold text-gray-900">Pause Indefinitely</span>
                      <p className="text-xs text-gray-500">Resume manually when ready</p>
                    </div>
                  </label>
                  
                  {[1, 3, 7, 14, 30].map((days) => (
                    <label
                      key={days}
                      className="flex items-center p-3 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-orange-300 transition-all"
                    >
                      <input
                        type="radio"
                        name="pauseDuration"
                        value={days}
                        checked={pauseDays === days}
                        onChange={() => setPauseDays(days)}
                        className="mr-3 text-orange-600 focus:ring-orange-500"
                      />
                      <div>
                        <span className="font-semibold text-gray-900">Pause for {days} day{days !== 1 ? 's' : ''}</span>
                        <p className="text-xs text-gray-500">
                          Auto-resumes on {new Date(Date.now() + days * 24 * 60 * 60 * 1000).toLocaleDateString()}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  onClick={handlePauseStreak}
                  className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-lg hover:from-orange-700 hover:to-orange-800 transition-all font-semibold shadow-lg"
                >
                  Confirm Pause
                </button>
                <button
                  onClick={() => {
                    setShowPauseModal(false);
                    setPauseDays(null);
                  }}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-semibold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

