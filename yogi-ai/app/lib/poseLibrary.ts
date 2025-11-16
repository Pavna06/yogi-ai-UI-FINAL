export interface PoseStep {
  stepNumber: number;
  instruction: string;
  duration?: number; // in seconds
  imageUrl?: string; // URL to step demonstration image
}

export interface YogaPose {
  id: string;
  name: string;
  sanskritName?: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: string;
  imageUrl?: string;
  description: string;
  steps: PoseStep[];
  benefits: string[];
  tips: string[];
}

export const yogaPoses: YogaPose[] = [
  {
    id: 'mountain-pose',
    name: 'Mountain Pose',
    sanskritName: 'Tadasana',
    difficulty: 'beginner',
    category: 'Standing',
    description: 'The foundation of all standing poses, Mountain Pose teaches you to stand with steadiness and ease.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Stand with your feet together, big toes touching, heels slightly apart.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Distribute your weight evenly across both feet. Press down through all four corners of your feet.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Engage your thigh muscles and lift your kneecaps. Draw your tailbone down toward the floor.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Lengthen your spine. Lift your chest and roll your shoulders back and down.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Relax your arms at your sides with palms facing forward. Keep your head in a neutral position.',
        duration: 10,
      },
      {
        stepNumber: 6,
        instruction: 'Breathe deeply and hold this pose, feeling grounded and tall like a mountain.',
        duration: 10,
      },
    ],
    benefits: ['Improves posture', 'Strengthens thighs and core', 'Increases body awareness'],
    tips: ['Keep your gaze soft and forward', 'Don\'t lock your knees', 'Breathe naturally'],
  },
  {
    id: 'child-pose',
    name: 'Child\'s Pose',
    sanskritName: 'Balasana',
    difficulty: 'beginner',
    category: 'Restorative',
    description: 'A gentle resting pose that calms the mind and relieves stress.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start on your hands and knees, with your knees hip-width apart.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Sit back on your heels and bring your big toes together.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Exhale and lower your torso between your thighs.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Rest your forehead on the floor or a cushion.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Extend your arms forward with palms facing down, or rest them alongside your body.',
        duration: 10,
      },
      {
        stepNumber: 6,
        instruction: 'Relax completely and breathe deeply into your back.',
        duration: 15,
      },
    ],
    benefits: ['Relieves stress and fatigue', 'Stretches hips and thighs', 'Calms the mind'],
    tips: ['Keep your arms active if extending forward', 'Breathe into your back body', 'Relax your shoulders'],
  },
  {
    id: 'downward-dog',
    name: 'Downward-Facing Dog',
    sanskritName: 'Adho Mukha Svanasana',
    difficulty: 'beginner',
    category: 'Inversion',
    description: 'A foundational pose that stretches and strengthens the entire body.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start on your hands and knees, with your wrists slightly ahead of your shoulders.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Tuck your toes under and lift your hips up and back.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Straighten your legs as much as comfortable, but keep a slight bend in your knees if needed.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Press firmly through your hands, spreading your fingers wide.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Lengthen your spine and draw your shoulder blades down your back.',
        duration: 5,
      },
      {
        stepNumber: 6,
        instruction: 'Hold the pose and breathe deeply, feeling the stretch through your entire body.',
        duration: 15,
      },
    ],
    benefits: ['Strengthens arms and legs', 'Stretches hamstrings and calves', 'Improves circulation'],
    tips: ['Keep your head between your arms', 'Bend your knees if your hamstrings are tight', 'Press evenly through both hands'],
  },
  {
    id: 'warrior-1',
    name: 'Warrior I',
    sanskritName: 'Virabhadrasana I',
    difficulty: 'intermediate',
    category: 'Standing',
    description: 'A powerful standing pose that builds strength and focus.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start in Mountain Pose, then step your left foot back about 4 feet.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Turn your left foot out 45 degrees and align your right heel with your left heel.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Bend your right knee directly over your right ankle, creating a 90-degree angle.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Square your hips forward and keep your left leg straight and strong.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Raise your arms overhead, palms facing each other, and reach up through your fingertips.',
        duration: 5,
      },
      {
        stepNumber: 6,
        instruction: 'Gaze forward or up at your hands. Hold the pose and breathe deeply.',
        duration: 15,
      },
    ],
    benefits: ['Strengthens legs and core', 'Opens hips and chest', 'Improves balance'],
    tips: ['Keep your front knee aligned over your ankle', 'Square your hips forward', 'Engage your core'],
  },
  {
    id: 'warrior-2',
    name: 'Warrior II',
    sanskritName: 'Virabhadrasana II',
    difficulty: 'intermediate',
    category: 'Standing',
    description: 'A dynamic standing pose that builds strength and endurance.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start in Mountain Pose, then step your feet wide apart, about 4 feet.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Turn your right foot out 90 degrees and your left foot in slightly.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Bend your right knee over your right ankle, creating a 90-degree angle.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Extend your arms parallel to the floor, reaching in opposite directions.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Turn your head to gaze over your right hand. Keep your shoulders relaxed.',
        duration: 5,
      },
      {
        stepNumber: 6,
        instruction: 'Hold the pose, feeling strong and steady like a warrior.',
        duration: 15,
      },
    ],
    benefits: ['Strengthens legs and glutes', 'Opens hips', 'Improves stamina'],
    tips: ['Keep your front knee aligned', 'Engage your core', 'Relax your shoulders'],
  },
  {
    id: 'tree-pose',
    name: 'Tree Pose',
    sanskritName: 'Vrikshasana',
    difficulty: 'intermediate',
    category: 'Balance',
    description: 'A balancing pose that improves focus and stability.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start in Mountain Pose with your feet together.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Shift your weight onto your left foot and lift your right foot.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Place your right foot on your left inner thigh, calf, or ankle. Avoid placing it on your knee.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Press your foot into your leg and your leg into your foot for stability.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Bring your hands to your heart center, or raise them overhead like branches.',
        duration: 5,
      },
      {
        stepNumber: 6,
        instruction: 'Find a focal point and hold the pose, breathing steadily.',
        duration: 15,
      },
    ],
    benefits: ['Improves balance', 'Strengthens legs and core', 'Enhances focus'],
    tips: ['Find a steady gaze point', 'Don\'t place foot on knee joint', 'Engage your standing leg'],
  },
  {
    id: 'cat-cow',
    name: 'Cat-Cow Stretch',
    sanskritName: 'Marjaryasana-Bitilasana',
    difficulty: 'beginner',
    category: 'Warm-up',
    description: 'A gentle flow that warms up the spine and improves flexibility.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Start on your hands and knees in a tabletop position.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'For Cow Pose: Inhale and drop your belly toward the floor. Lift your chin and chest, and look up.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'For Cat Pose: Exhale and round your spine toward the ceiling. Tuck your chin to your chest.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Continue flowing between Cat and Cow poses with your breath.',
        duration: 20,
      },
      {
        stepNumber: 5,
        instruction: 'Move slowly and smoothly, coordinating each movement with your breath.',
        duration: 10,
      },
    ],
    benefits: ['Warms up the spine', 'Improves flexibility', 'Relieves back tension'],
    tips: ['Move with your breath', 'Keep your movements slow and controlled', 'Protect your wrists'],
  },
  {
    id: 'bridge-pose',
    name: 'Bridge Pose',
    sanskritName: 'Setu Bandhasana',
    difficulty: 'intermediate',
    category: 'Backbend',
    description: 'A gentle backbend that opens the chest and strengthens the back.',
    steps: [
      {
        stepNumber: 1,
        instruction: 'Lie on your back with your knees bent and feet flat on the floor, hip-width apart.',
        duration: 5,
      },
      {
        stepNumber: 2,
        instruction: 'Place your arms alongside your body with palms facing down.',
        duration: 5,
      },
      {
        stepNumber: 3,
        instruction: 'Press through your feet and lift your hips up toward the ceiling.',
        duration: 5,
      },
      {
        stepNumber: 4,
        instruction: 'Keep your thighs parallel and engage your glutes.',
        duration: 5,
      },
      {
        stepNumber: 5,
        instruction: 'Clasp your hands underneath your body and roll your shoulders under.',
        duration: 5,
      },
      {
        stepNumber: 6,
        instruction: 'Hold the pose and breathe deeply, opening your chest.',
        duration: 15,
      },
    ],
    benefits: ['Strengthens back and glutes', 'Opens chest and shoulders', 'Stretches hip flexors'],
    tips: ['Keep your knees aligned over your ankles', 'Don\'t overextend your neck', 'Engage your core'],
  },
];

export function getPosesByLevel(
  level: 'beginner' | 'intermediate' | 'advanced',
  username?: string
): YogaPose[] {
  const levelPoses = yogaPoses.filter(pose => pose.difficulty === level);
  
  // Include custom poses if username provided
  if (username && typeof window !== 'undefined') {
    try {
      const { getCustomPoses } = require('./storage');
      const customPoses = getCustomPoses(username).filter((pose: YogaPose) => pose.difficulty === level);
      return [...levelPoses, ...customPoses];
    } catch (error) {
      // If storage not available, return only built-in poses
      return levelPoses;
    }
  }
  
  return levelPoses;
}

export function getPoseById(id: string, username?: string): YogaPose | undefined {
  const builtInPose = yogaPoses.find(pose => pose.id === id);
  if (builtInPose) return builtInPose;
  
  // Check custom poses if username provided
  if (username && typeof window !== 'undefined') {
    try {
      const { getCustomPoses } = require('./storage');
      const customPoses = getCustomPoses(username);
      return customPoses.find((pose: YogaPose) => pose.id === id);
    } catch (error) {
      return undefined;
    }
  }
  
  return undefined;
}

/**
 * Get image URL for a pose step
 * Uses placeholder service or generates pose-specific URLs
 */
export function getStepImageUrl(poseId: string, poseName: string, stepNumber: number): string {
  // For production, you would use actual image URLs or an image generation service
  // For now, using placeholder images with yoga pose descriptions
  const poseKeywords: Record<string, string> = {
    'mountain-pose': 'standing-yoga-mountain-pose',
    'child-pose': 'yoga-child-pose-balasana',
    'downward-dog': 'yoga-downward-dog-pose',
    'cat-cow': 'yoga-cat-cow-stretch',
    'warrior-1': 'yoga-warrior-one-pose',
    'warrior-2': 'yoga-warrior-two-pose',
    'tree-pose': 'yoga-tree-pose-balance',
    'bridge-pose': 'yoga-bridge-pose',
    'triangle-pose': 'yoga-triangle-pose',
    'cobra-pose': 'yoga-cobra-pose',
  };

  const keyword = poseKeywords[poseId] || 'yoga-pose';
  
  // Using placeholder images with pose name
  // via.placeholder.com is a reliable service that's still functional
  // For production, replace with actual image URLs or a working image service
  const text = `${poseName.replace(/\s+/g, ' ')} - Step ${stepNumber}`;
  const encodedText = encodeURIComponent(text);
  return `https://via.placeholder.com/600x400/FF9933/FFFFFF?text=${encodedText}`;
  
  // Fallback options (commented out, uncomment if Unsplash doesn't work):
  // Option 1: Use placeholder service with pose name
  // const text = `${poseName.replace(/\s+/g, '+')}+Step+${stepNumber}`;
  // return `https://via.placeholder.com/600x400/FF9933/FFFFFF?text=${text}`;
  
  // Option 2: Use specific Unsplash image IDs for known poses
  // const unsplashImages: Record<string, string> = {
  //   'mountain-pose': 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b',
  //   'child-pose': 'https://images.unsplash.com/photo-1506126613408-eca07ce68773',
  //   'downward-dog': 'https://images.unsplash.com/photo-1518611012118-696072aa579a',
  // };
  // return unsplashImages[poseId] ? `${unsplashImages[poseId]}?w=600&h=400&fit=crop` : `https://source.unsplash.com/600x400/?yoga`;
  
  // Option 3: Use yoga pose image service (if available)
  // return `https://yoga-api.example.com/images/${poseId}/step-${stepNumber}.jpg`;
}

/**
 * Generate or get step image URL for a pose step
 */
export function getStepImage(pose: YogaPose, step: PoseStep): string {
  // If step has explicit imageUrl, use it
  if (step.imageUrl) {
    return step.imageUrl;
  }
  
  // Otherwise generate based on pose and step
  return getStepImageUrl(pose.id, pose.name, step.stepNumber);
}

export function generatePracticeSequence(
  level: 'beginner' | 'intermediate' | 'advanced',
  duration: number = 20
): YogaPose[] {
  const availablePoses = getPosesByLevel(level);
  const sequence: YogaPose[] = [];
  let totalDuration = 0;

  // Always start with Mountain Pose for beginners
  if (level === 'beginner') {
    const mountainPose = getPoseById('mountain-pose');
    if (mountainPose) {
      sequence.push(mountainPose);
      totalDuration += mountainPose.steps.reduce((sum, step) => sum + (step.duration || 10), 0);
    }
  }

  // Add poses until we reach the desired duration
  while (totalDuration < duration * 60 && availablePoses.length > 0) {
    const randomPose = availablePoses[Math.floor(Math.random() * availablePoses.length)];
    const poseDuration = randomPose.steps.reduce((sum, step) => sum + (step.duration || 10), 0);
    
    if (totalDuration + poseDuration <= duration * 60) {
      sequence.push(randomPose);
      totalDuration += poseDuration;
    } else {
      break;
    }
  }

  // Always end with Child's Pose
  const childPose = getPoseById('child-pose');
  if (childPose && !sequence.find(p => p.id === 'child-pose')) {
    sequence.push(childPose);
  }

  return sequence;
}

