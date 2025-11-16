// AI-powered pose generation from user description

import { YogaPose, PoseStep } from './poseLibrary';

/**
 * Analyzes user description and generates structured yoga pose details
 * For hackathon: Uses intelligent pattern matching and structured generation
 * In production: Would call an LLM API like OpenAI, Anthropic, or Google Gemini
 */
export async function generatePoseFromDescription(
  description: string,
  level: 'beginner' | 'intermediate' | 'advanced' = 'beginner'
): Promise<Partial<YogaPose>> {
  // Normalize description
  const normalizedDesc = description.toLowerCase().trim();
  
  // Extract pose name (first few words or common patterns)
  const words = description.split(/\s+/);
  const poseName = words.slice(0, 3).join(' ').replace(/\b\w/g, l => l.toUpperCase());
  
  // Generate ID from name
  const poseId = `custom-${poseName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}-${Date.now()}`;
  
  // Analyze description for difficulty indicators
  const difficultyKeywords = {
    beginner: ['easy', 'simple', 'gentle', 'basic', 'relax', 'rest'],
    intermediate: ['balance', 'strength', 'flexibility', 'hold', 'moderate'],
    advanced: ['challenging', 'advanced', 'intense', 'complex', 'powerful', 'inversion', 'arm balance']
  };
  
  let detectedDifficulty = level;
  for (const [diff, keywords] of Object.entries(difficultyKeywords)) {
    if (keywords.some(keyword => normalizedDesc.includes(keyword))) {
      detectedDifficulty = diff as typeof level;
      break;
    }
  }
  
  // Extract category
  const categoryKeywords: Record<string, string[]> = {
    'Standing': ['stand', 'upright', 'balance', 'leg', 'foot'],
    'Seated': ['sit', 'floor', 'seated', 'ground'],
    'Supine': ['lie', 'back', 'supine', 'laying', 'laying down'],
    'Prone': ['prone', 'belly', 'face down', 'face-down'],
    'Inversion': ['invert', 'headstand', 'handstand', 'upside', 'shoulder stand'],
    'Balance': ['balance', 'one leg', 'one-leg', 'standing balance'],
    'Twist': ['twist', 'rotate', 'spine twist'],
    'Forward Fold': ['fold', 'forward', 'bend forward'],
    'Backbend': ['backbend', 'arch', 'backward', 'bend back', 'cobra', 'wheel'],
    'Restorative': ['rest', 'restorative', 'relax', 'recovery']
  };
  
  let detectedCategory = 'Standing';
  for (const [cat, keywords] of Object.entries(categoryKeywords)) {
    if (keywords.some(keyword => normalizedDesc.includes(keyword))) {
      detectedCategory = cat;
      break;
    }
  }
  
  // Generate steps based on description
  const steps: PoseStep[] = generateStepsFromDescription(normalizedDesc);
  
  // Generate benefits
  const benefits = generateBenefitsFromDescription(normalizedDesc, detectedCategory);
  
  // Generate tips
  const tips = generateTipsFromDescription(normalizedDesc, detectedDifficulty);
  
  // Generate full description
  const fullDescription = generateFullDescription(description, detectedCategory, detectedDifficulty);
  
  // Check for Sanskrit name indicators
  let sanskritName: string | undefined;
  if (normalizedDesc.includes('asana') || normalizedDesc.includes('sanskrit')) {
    // Try to extract or generate Sanskrit name
    sanskritName = poseName.split(' ')[0] + 'asana';
  }
  
  return {
    id: poseId,
    name: poseName,
    sanskritName,
    difficulty: detectedDifficulty,
    category: detectedCategory,
    description: fullDescription,
    steps,
    benefits,
    tips,
  };
}

function generateStepsFromDescription(description: string): PoseStep[] {
  const steps: PoseStep[] = [];
  let stepNumber = 1;
  
  // Pattern matching for common pose structures
  if (description.includes('stand')) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Start in Mountain Pose with feet hip-width apart, grounding through all four corners of your feet.',
      duration: 5
    });
  }
  
  if (description.includes('sit') || description.includes('seated')) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Sit comfortably on the floor or a mat with your legs extended or crossed.',
      duration: 5
    });
  }
  
  // Default steps if no pattern matches
  if (steps.length === 0) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Find a comfortable starting position based on the pose description.',
      duration: 5
    });
  }
  
  // Add movement instructions
  if (description.includes('lift') || description.includes('raise')) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Gradually lift and extend according to the pose requirements, maintaining alignment.',
      duration: 5
    });
  }
  
  if (description.includes('hold') || description.includes('maintain')) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Hold the pose steadily, focusing on steady breathing and maintaining proper alignment.',
      duration: 10
    });
  }
  
  // Add breathing instruction
  steps.push({
    stepNumber: stepNumber++,
    instruction: 'Breathe deeply and evenly, allowing your breath to guide you deeper into the pose.',
    duration: 10
  });
  
  // Ensure at least 3 steps
  while (steps.length < 3) {
    steps.push({
      stepNumber: stepNumber++,
      instruction: 'Maintain awareness of your body alignment and breath throughout the pose.',
      duration: 5
    });
  }
  
  return steps;
}

function generateBenefitsFromDescription(description: string, category: string): string[] {
  const benefits: string[] = [];
  
  // Category-based benefits
  const categoryBenefits: Record<string, string[]> = {
    'Standing': ['Improves balance', 'Strengthens legs', 'Enhances posture'],
    'Seated': ['Promotes flexibility', 'Calms the mind', 'Improves hip mobility'],
    'Supine': ['Relaxes the body', 'Opens the front body', 'Supports spinal health'],
    'Balance': ['Enhances focus', 'Improves coordination', 'Strengthens core'],
    'Twist': ['Detoxifies the body', 'Improves spinal mobility', 'Aids digestion'],
    'Forward Fold': ['Calms the nervous system', 'Stretches hamstrings', 'Promotes introspection'],
    'Backbend': ['Opens the heart', 'Improves posture', 'Energizes the body'],
  };
  
  if (categoryBenefits[category]) {
    benefits.push(...categoryBenefits[category]);
  } else {
    benefits.push('Improves flexibility', 'Enhances body awareness', 'Promotes relaxation');
  }
  
  // Description-based benefits
  if (description.includes('strength') || description.includes('strong')) {
    benefits.push('Builds muscular strength');
  }
  if (description.includes('flexibility') || description.includes('stretch')) {
    benefits.push('Increases flexibility');
  }
  if (description.includes('balance')) {
    benefits.push('Improves balance and coordination');
  }
  if (description.includes('relax') || description.includes('calm')) {
    benefits.push('Reduces stress and anxiety');
  }
  if (description.includes('core') || description.includes('abs')) {
    benefits.push('Strengthens core muscles');
  }
  
  // Ensure at least 3 benefits
  while (benefits.length < 3) {
    benefits.push('Enhances overall well-being');
  }
  
  return benefits.slice(0, 5); // Limit to 5 benefits
}

function generateTipsFromDescription(description: string, difficulty: string): string[] {
  const tips: string[] = [];
  
  // Difficulty-based tips
  if (difficulty === 'beginner') {
    tips.push('Start slowly and listen to your body');
    tips.push('Use props if needed for support');
  } else if (difficulty === 'intermediate') {
    tips.push('Maintain steady breathing throughout');
    tips.push('Focus on alignment over depth');
  } else {
    tips.push('Ensure proper warm-up before attempting');
    tips.push('Practice under supervision if new to this pose');
  }
  
  // Description-based tips
  if (description.includes('balance')) {
    tips.push('Focus your gaze on a fixed point to maintain balance');
  }
  if (description.includes('back') || description.includes('spine')) {
    tips.push('Keep your spine long and avoid compressing the lower back');
  }
  if (description.includes('knee') || description.includes('joint')) {
    tips.push('Avoid locking your joints; maintain a slight micro-bend');
  }
  
  // Ensure at least 2 tips
  while (tips.length < 2) {
    tips.push('Breathe deeply and maintain awareness');
  }
  
  return tips.slice(0, 4); // Limit to 4 tips
}

function generateFullDescription(userDesc: string, category: string, difficulty: string): string {
  // Enhance user description with structured information
  const levelDesc = difficulty === 'beginner' ? 'gentle' : difficulty === 'intermediate' ? 'moderate' : 'challenging';
  return `A ${levelDesc} ${category.toLowerCase()} yoga pose. ${userDesc.charAt(0).toUpperCase() + userDesc.slice(1)}. This pose helps improve flexibility, strength, and body awareness while promoting mindfulness and relaxation.`;
}

/**
 * Enhanced version that could call an actual LLM API
 * This is a placeholder for production use with real AI services
 */
export async function generatePoseWithLLM(
  description: string,
  level: 'beginner' | 'intermediate' | 'advanced' = 'beginner'
): Promise<Partial<YogaPose>> {
  // In production, this would call an LLM API:
  // Example with OpenAI:
  /*
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [{
        role: 'system',
        content: 'You are a yoga expert. Generate structured yoga pose information from user descriptions.'
      }, {
        role: 'user',
        content: `Create a yoga pose from this description: ${description}. Level: ${level}. Return JSON with: name, sanskritName, difficulty, category, description, steps (array with stepNumber, instruction, duration), benefits (array), tips (array).`
      }]
    })
  });
  
  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
  */
  
  // For now, use the pattern-based approach
  return generatePoseFromDescription(description, level);
}

