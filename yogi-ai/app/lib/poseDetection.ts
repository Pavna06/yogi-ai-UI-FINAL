// Dynamic imports to avoid SSR issues
let posenet: any;
let tf: any;

const loadTensorFlow = async () => {
  if (typeof window === 'undefined') return;
  
  if (!tf) {
    tf = await import('@tensorflow/tfjs');
  }
  if (!posenet) {
    posenet = await import('@tensorflow-models/posenet');
  }
};

export interface PoseKeypoint {
  position: { x: number; y: number };
  score: number;
  part: string;
}

export interface Pose {
  keypoints: PoseKeypoint[];
  score: number;
}

export interface PostureFeedback {
  isValid: boolean;
  message: string;
  suggestions: string[];
  accuracyScore?: number; // Overall accuracy percentage (0-100)
  accuracyBreakdown?: {
    visibility: number; // How many key points are detected (0-100)
    alignment: number; // Shoulder/hip alignment score (0-100)
    balance: number; // Spine and center of gravity score (0-100)
    posture: number; // Overall posture quality (0-100)
  };
}

export class PoseDetector {
  private net: any = null;
  private isInitialized = false;

  async initialize() {
    if (this.isInitialized) return;
    
    try {
      await loadTensorFlow();
      if (!tf || !posenet) {
        throw new Error('Failed to load TensorFlow.js');
      }
      
      await tf.ready();
      this.net = await posenet.load({
        architecture: 'MobileNetV1',
        outputStride: 16,
        inputResolution: 257,
        multiplier: 0.75,
      });
      this.isInitialized = true;
      console.log('PoseNet model loaded successfully');
    } catch (error) {
      console.error('Error loading PoseNet:', error);
      throw error;
    }
  }

  async detectPose(video: HTMLVideoElement): Promise<Pose | null> {
    if (!this.net || !this.isInitialized) {
      await this.initialize();
    }

    if (!this.net) return null;

    try {
      const pose = await this.net.estimateSinglePose(video, {
        flipHorizontal: false,
      });
      return pose;
    } catch (error) {
      console.error('Error detecting pose:', error);
      return null;
    }
  }

  getKeypoint(pose: Pose, partName: string): PoseKeypoint | null {
    return pose.keypoints.find((kp) => kp.part === partName) || null;
  }

  calculateDistance(kp1: PoseKeypoint, kp2: PoseKeypoint): number {
    const dx = kp1.position.x - kp2.position.x;
    const dy = kp1.position.y - kp2.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  calculateAngle(
    kp1: PoseKeypoint,
    kp2: PoseKeypoint,
    kp3: PoseKeypoint
  ): number {
    const a = this.calculateDistance(kp2, kp3);
    const b = this.calculateDistance(kp1, kp3);
    const c = this.calculateDistance(kp1, kp2);
    const angle = Math.acos((a * a + c * c - b * b) / (2 * a * c));
    return (angle * 180) / Math.PI;
  }

  analyzePosture(pose: Pose): PostureFeedback {
    const feedback: PostureFeedback = {
      isValid: true,
      message: 'Good posture!',
      suggestions: [],
      accuracyBreakdown: {
        visibility: 0,
        alignment: 0,
        balance: 0,
        posture: 0,
      },
      accuracyScore: 0,
    };

    // Get key points
    const nose = this.getKeypoint(pose, 'nose');
    const leftShoulder = this.getKeypoint(pose, 'leftShoulder');
    const rightShoulder = this.getKeypoint(pose, 'rightShoulder');
    const leftHip = this.getKeypoint(pose, 'leftHip');
    const rightHip = this.getKeypoint(pose, 'rightHip');
    const leftKnee = this.getKeypoint(pose, 'leftKnee');
    const rightKnee = this.getKeypoint(pose, 'rightKnee');
    const leftAnkle = this.getKeypoint(pose, 'leftAnkle');
    const rightAnkle = this.getKeypoint(pose, 'rightAnkle');
    const leftElbow = this.getKeypoint(pose, 'leftElbow');
    const rightElbow = this.getKeypoint(pose, 'rightElbow');
    const leftWrist = this.getKeypoint(pose, 'leftWrist');
    const rightWrist = this.getKeypoint(pose, 'rightWrist');

    // Calculate visibility score (0-100)
    const requiredPoints = [nose, leftShoulder, rightShoulder, leftHip, rightHip];
    const optionalPoints = [leftKnee, rightKnee, leftAnkle, rightAnkle, leftElbow, rightElbow, leftWrist, rightWrist];
    
    const requiredDetected = requiredPoints.filter(p => p && p.score > 0.5).length;
    const optionalDetected = optionalPoints.filter(p => p && p.score > 0.5).length;
    const visibilityScore = Math.round(
      (requiredDetected / requiredPoints.length) * 70 + 
      (optionalDetected / optionalPoints.length) * 30
    );
    feedback.accuracyBreakdown!.visibility = visibilityScore;

    // Check if key points are detected
    if (!nose || !leftShoulder || !rightShoulder || !leftHip || !rightHip) {
      feedback.isValid = false;
      feedback.message = 'Please ensure your full body is visible in the frame';
      feedback.suggestions.push('Move back or adjust camera angle');
      feedback.accuracyScore = visibilityScore;
      return feedback;
    }

    // Calculate alignment score (0-100)
    let alignmentScore = 100;
    let alignmentIssues = 0;

    // Check shoulder alignment
    if (leftShoulder && rightShoulder) {
      const shoulderDiff = Math.abs(leftShoulder.position.y - rightShoulder.position.y);
      const shoulderScore = Math.max(0, 100 - (shoulderDiff * 2)); // Max penalty: 100 points
      alignmentScore = Math.min(alignmentScore, shoulderScore);
      if (shoulderDiff > 30) {
        feedback.suggestions.push('Keep your shoulders level');
        feedback.isValid = false;
        alignmentIssues++;
      }
    }

    // Check hip alignment
    if (leftHip && rightHip) {
      const hipDiff = Math.abs(leftHip.position.y - rightHip.position.y);
      const hipScore = Math.max(0, 100 - (hipDiff * 2));
      alignmentScore = Math.min(alignmentScore, hipScore);
      if (hipDiff > 30) {
        feedback.suggestions.push('Align your hips evenly');
        feedback.isValid = false;
        alignmentIssues++;
      }
    }

    // Average alignment score
    const alignmentFinal = alignmentIssues > 0 ? alignmentScore : 100;
    feedback.accuracyBreakdown!.alignment = Math.round(alignmentFinal);

    // Calculate balance/spine alignment score (0-100)
    let balanceScore = 100;
    if (nose && leftHip && rightHip) {
      const avgHipX = (leftHip.position.x + rightHip.position.x) / 2;
      const spineAlignment = Math.abs(nose.position.x - avgHipX);
      balanceScore = Math.max(0, 100 - (spineAlignment * 1.5)); // Max penalty: 100 points
      
      if (spineAlignment > 50) {
        feedback.suggestions.push('Keep your spine straight and centered');
        feedback.isValid = false;
      }
    }
    feedback.accuracyBreakdown!.balance = Math.round(balanceScore);

    // Calculate overall posture score
    let postureScore = 100;
    if (leftKnee && rightKnee && leftAnkle && rightAnkle) {
      const leftLegAngle = this.calculateAngle(leftHip!, leftKnee, leftAnkle);
      const rightLegAngle = this.calculateAngle(rightHip!, rightKnee, rightAnkle);
      
      // Check for proper leg angles (penalize extreme angles)
      const leftAngleScore = leftLegAngle > 150 ? 100 : Math.max(0, (leftLegAngle / 150) * 100);
      const rightAngleScore = rightLegAngle > 150 ? 100 : Math.max(0, (rightLegAngle / 150) * 100);
      postureScore = (leftAngleScore + rightAngleScore) / 2;
      
      if (leftLegAngle < 120 || rightLegAngle < 120) {
        feedback.suggestions.push('Maintain proper leg alignment');
      }
    }
    feedback.accuracyBreakdown!.posture = Math.round(postureScore);

    // Calculate overall accuracy score (weighted average)
    const overallAccuracy = Math.round(
      visibilityScore * 0.25 + // 25% weight on visibility
      alignmentFinal * 0.30 + // 30% weight on alignment
      balanceScore * 0.25 + // 25% weight on balance
      postureScore * 0.20 // 20% weight on posture
    );
    feedback.accuracyScore = overallAccuracy;

    // Update validity based on overall accuracy
    if (overallAccuracy < 60) {
      feedback.isValid = false;
    }

    if (feedback.suggestions.length === 0) {
      feedback.message = 'Excellent posture! Keep it up!';
    } else {
      feedback.message = 'Adjust your posture for better alignment';
    }

    return feedback;
  }

  detectBreathCycle(
    currentPose: Pose,
    previousPose: Pose | null,
    breathHistory: number[],
    lastBreathDirection: 'up' | 'down' | null
  ): { isBreath: boolean; chestMovement: number; direction: 'up' | 'down' | null } {
    if (!previousPose) {
      return { isBreath: false, chestMovement: 0, direction: null };
    }

    const currentLeftShoulder = this.getKeypoint(currentPose, 'leftShoulder');
    const currentRightShoulder = this.getKeypoint(currentPose, 'rightShoulder');
    const currentNose = this.getKeypoint(currentPose, 'nose');
    const prevLeftShoulder = this.getKeypoint(previousPose, 'leftShoulder');
    const prevRightShoulder = this.getKeypoint(previousPose, 'rightShoulder');
    const prevNose = this.getKeypoint(previousPose, 'nose');

    if (
      !currentLeftShoulder ||
      !currentRightShoulder ||
      !prevLeftShoulder ||
      !prevRightShoulder ||
      !currentNose ||
      !prevNose
    ) {
      return { isBreath: false, chestMovement: 0, direction: null };
    }

    // Calculate average vertical position of shoulders (chest center)
    const currentChestY =
      (currentLeftShoulder.position.y + currentRightShoulder.position.y) / 2;
    const prevChestY =
      (prevLeftShoulder.position.y + prevRightShoulder.position.y) / 2;

    // Calculate chest expansion (distance between shoulders)
    const currentChestWidth = this.calculateDistance(
      currentLeftShoulder,
      currentRightShoulder
    );
    const prevChestWidth = this.calculateDistance(
      prevLeftShoulder,
      prevRightShoulder
    );

    // Vertical movement (more reliable for breathing)
    const verticalMovement = currentChestY - prevChestY; // Negative = up (inhale), Positive = down (exhale)
    const widthChange = currentChestWidth - prevChestWidth; // Positive = expansion (inhale)
    
    // Combined movement indicator
    const chestMovement = Math.abs(verticalMovement) + Math.abs(widthChange * 0.5);

    // Determine direction
    let direction: 'up' | 'down' | null = null;
    if (verticalMovement < -2) {
      direction = 'up'; // Chest rising = inhale
    } else if (verticalMovement > 2) {
      direction = 'down'; // Chest falling = exhale
    }

    // Store movement history
    breathHistory.push(chestMovement);
    if (breathHistory.length > 60) { // Keep last 60 frames (6 seconds at 10fps)
      breathHistory.shift();
    }

    // Calculate statistics for better detection
    if (breathHistory.length < 10) {
      return { isBreath: false, chestMovement, direction };
    }

    const sortedHistory = [...breathHistory].sort((a, b) => a - b);
    const median = sortedHistory[Math.floor(sortedHistory.length / 2)];
    const q3 = sortedHistory[Math.floor(sortedHistory.length * 0.75)];
    const threshold = Math.max(median * 1.8, q3 * 1.3, 8); // Adaptive threshold

    // Detect breath cycle: need significant movement AND direction change
    const isSignificantMovement = chestMovement > threshold;
    const hasDirectionChange = lastBreathDirection && direction && lastBreathDirection !== direction;
    
    // Count breath on direction change from up to down (completing inhale-exhale cycle)
    const isBreath = isSignificantMovement && 
                     direction === 'down' && 
                     lastBreathDirection === 'up' &&
                     chestMovement > 10;

    return { isBreath, chestMovement, direction };
  }

  drawPoseOnCanvas(
    canvas: HTMLCanvasElement,
    pose: Pose,
    video: HTMLVideoElement
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size to match video display size (not video element size)
    const rect = video.getBoundingClientRect();
    const displayWidth = rect.width || video.videoWidth || 640;
    const displayHeight = rect.height || video.videoHeight || 480;
    const videoWidth = video.videoWidth || displayWidth;
    const videoHeight = video.videoHeight || displayHeight;
    
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    
    // Scale factor to map video coordinates to canvas coordinates
    const scaleX = displayWidth / videoWidth;
    const scaleY = displayHeight / videoHeight;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw skeleton connections first (so keypoints appear on top)
    const adjacentKeyPoints = [
      // Head and torso
      ['nose', 'leftShoulder'],
      ['nose', 'rightShoulder'],
      ['leftShoulder', 'rightShoulder'],
      // Arms
      ['leftShoulder', 'leftElbow'],
      ['leftElbow', 'leftWrist'],
      ['rightShoulder', 'rightElbow'],
      ['rightElbow', 'rightWrist'],
      // Torso
      ['leftShoulder', 'leftHip'],
      ['rightShoulder', 'rightHip'],
      ['leftHip', 'rightHip'],
      // Spine (nose to center of hips for better visibility)
      ['nose', 'leftHip'],
      ['nose', 'rightHip'],
      // Legs
      ['leftHip', 'leftKnee'],
      ['leftKnee', 'leftAnkle'],
      ['rightHip', 'rightKnee'],
      ['rightKnee', 'rightAnkle'],
    ];

    // Draw skeleton with thicker, more visible lines
    adjacentKeyPoints.forEach(([part1, part2]) => {
      const kp1 = this.getKeypoint(pose, part1);
      const kp2 = this.getKeypoint(pose, part2);

      if (kp1 && kp2 && kp1.score > 0.5 && kp2.score > 0.5) {
        const x1 = kp1.position.x * scaleX;
        const y1 = kp1.position.y * scaleY;
        const x2 = kp2.position.x * scaleX;
        const y2 = kp2.position.y * scaleY;
        
        // Draw shadow/outline for better visibility
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        
        // Draw main skeleton line with bright cyan color
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#00ffff'; // Bright cyan
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
        
        // Draw inner highlight for extra visibility
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    });

    // Draw keypoints with larger, more visible circles
    pose.keypoints.forEach((keypoint) => {
      if (keypoint.score > 0.5) {
        const x = keypoint.position.x * scaleX;
        const y = keypoint.position.y * scaleY;
        
        // Draw outer shadow circle for depth
        ctx.beginPath();
        ctx.arc(x, y, 12, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.fill();
        
        // Draw outer glow circle
        ctx.beginPath();
        ctx.arc(x, y, 11, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(0, 255, 255, 0.5)';
        ctx.fill();
        
        // Draw main circle
        ctx.beginPath();
        ctx.arc(x, y, 8, 0, 2 * Math.PI);
        ctx.fillStyle = '#00ffff'; // Bright cyan
        ctx.fill();
        
        // Draw inner highlight circle
        ctx.beginPath();
        ctx.arc(x, y, 5, 0, 2 * Math.PI);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        
        // Draw center dot
        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fillStyle = '#00ffff';
        ctx.fill();
      }
    });
  }
}

