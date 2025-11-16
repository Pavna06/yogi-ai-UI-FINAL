// Local storage utilities for user authentication and data

import { YogaPose } from './poseLibrary';

export interface User {
  username: string;
  email: string;
  phone: string;
  password: string;
  height: number;
  weight: number;
  gender: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  specializations: string[];
  streak: number;
  lastPracticeDate: string;
  streakPaused: boolean;
  streakPauseEndDate: string | null; // ISO date string or null
  weeklyStats: {
    caloriesBurned: number;
    timeSpent: number; // in minutes
    dates: string[];
  };
}

export interface Review {
  id: string;
  username: string;
  rating: number;
  comment: string;
  date: string;
}

// Get all users from localStorage
export function getUsers(): User[] {
  if (typeof window === 'undefined') return [];
  const users = localStorage.getItem('yogi_users');
  return users ? JSON.parse(users) : [];
}

// Save user to localStorage
export function saveUser(user: User): void {
  if (typeof window === 'undefined') return;
  const users = getUsers();
  const existingIndex = users.findIndex(u => u.username === user.username);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.push(user);
  }
  localStorage.setItem('yogi_users', JSON.stringify(users));
}

// Get user by username
export function getUserByUsername(username: string): User | null {
  const users = getUsers();
  return users.find(u => u.username === username) || null;
}

// Authenticate user
export function authenticateUser(username: string, password: string): User | null {
  const user = getUserByUsername(username);
  if (user && user.password === password) {
    return user;
  }
  return null;
}

// Set current user session
export function setCurrentUser(username: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('yogi_current_user', username);
}

// Get current user
export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  const username = localStorage.getItem('yogi_current_user');
  if (!username) return null;
  return getUserByUsername(username);
}

// Logout
export function logout(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('yogi_current_user');
}

// Update user streak
export function updateStreak(username: string): void {
  const user = getUserByUsername(username);
  if (!user) return;
  
  // Check if streak is paused
  if (user.streakPaused) {
    // Check if pause period has ended
    if (user.streakPauseEndDate) {
      const pauseEndDate = new Date(user.streakPauseEndDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      pauseEndDate.setHours(0, 0, 0, 0);
      
      // If pause has ended, automatically resume
      if (today > pauseEndDate) {
        user.streakPaused = false;
        user.streakPauseEndDate = null;
        saveUser(user);
      } else {
        // Still paused, don't update streak
        return;
      }
    } else {
      // Paused indefinitely, don't update streak
      return;
    }
  }
  
  const today = new Date().toDateString();
  const lastDate = user.lastPracticeDate ? new Date(user.lastPracticeDate).toDateString() : null;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toDateString();
  
  if (lastDate === today) {
    // Already practiced today
    return;
  } else if (lastDate === yesterdayStr) {
    // Continue streak
    user.streak += 1;
  } else {
    // Reset streak
    user.streak = 1;
  }
  
  user.lastPracticeDate = today;
  saveUser(user);
}

// Pause streak for a specific number of days
export function pauseStreak(username: string, days: number | null = null): void {
  const user = getUserByUsername(username);
  if (!user) return;
  
  user.streakPaused = true;
  
  if (days !== null && days > 0) {
    // Pause for specific number of days
    const pauseEndDate = new Date();
    pauseEndDate.setDate(pauseEndDate.getDate() + days);
    user.streakPauseEndDate = pauseEndDate.toISOString();
  } else {
    // Pause indefinitely
    user.streakPauseEndDate = null;
  }
  
  saveUser(user);
}

// Resume streak (unpause)
export function resumeStreak(username: string): void {
  const user = getUserByUsername(username);
  if (!user) return;
  
  user.streakPaused = false;
  user.streakPauseEndDate = null;
  saveUser(user);
}

// Update weekly stats
export function updateWeeklyStats(username: string, calories: number, minutes: number): void {
  const user = getUserByUsername(username);
  if (!user) return;
  
  const today = new Date().toISOString().split('T')[0];
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  // Remove dates older than 7 days
  user.weeklyStats.dates = user.weeklyStats.dates.filter(date => {
    return new Date(date) >= weekAgo;
  });
  
  // Add today's stats
  if (!user.weeklyStats.dates.includes(today)) {
    user.weeklyStats.dates.push(today);
    user.weeklyStats.caloriesBurned += calories;
    user.weeklyStats.timeSpent += minutes;
  }
  
  saveUser(user);
}

// Get reviews
export function getReviews(): Review[] {
  if (typeof window === 'undefined') return [];
  const reviews = localStorage.getItem('yogi_reviews');
  return reviews ? JSON.parse(reviews) : [];
}

// Add review
export function addReview(review: Review): void {
  if (typeof window === 'undefined') return;
  const reviews = getReviews();
  reviews.push(review);
  localStorage.setItem('yogi_reviews', JSON.stringify(reviews));
}

// Initialize default reviews
export function initializeDefaultReviews(): void {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem('yogi_reviews')) return; // Already initialized
  
  const defaultReviews: Review[] = [
    {
      id: '1',
      username: 'Sarah M.',
      rating: 5,
      comment: 'This app has transformed my yoga practice! The posture correction feature is incredibly helpful.',
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '2',
      username: 'Michael T.',
      rating: 5,
      comment: 'Love the breath tracking feature. It really helps me stay focused during my sessions.',
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '3',
      username: 'Emma L.',
      rating: 4,
      comment: 'Great app for beginners! The guided sessions are clear and easy to follow.',
      date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '4',
      username: 'David K.',
      rating: 5,
      comment: 'The weekly stats keep me motivated. I can see my progress clearly!',
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: '5',
      username: 'Lisa P.',
      rating: 5,
      comment: 'Best yoga app I\'ve tried. The real-time feedback is amazing!',
      date: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(),
    },
  ];
  
  localStorage.setItem('yogi_reviews', JSON.stringify(defaultReviews));
}

// Daily Plan Storage
export interface DailyPlan {
  date: string; // YYYY-MM-DD format
  poseIds: string[]; // Array of pose IDs
}

// Get today's plan for a user
export function getTodaysPlan(username: string): DailyPlan | null {
  if (typeof window === 'undefined') return null;
  const today = new Date().toISOString().split('T')[0];
  const planKey = `yogi_plan_${username}_${today}`;
  const plan = localStorage.getItem(planKey);
  return plan ? JSON.parse(plan) : null;
}

// Save today's plan for a user
export function saveTodaysPlan(username: string, poseIds: string[]): void {
  if (typeof window === 'undefined') return;
  const today = new Date().toISOString().split('T')[0];
  const planKey = `yogi_plan_${username}_${today}`;
  const plan: DailyPlan = {
    date: today,
    poseIds: poseIds,
  };
  localStorage.setItem(planKey, JSON.stringify(plan));
}

// Custom Pose Storage
export interface CustomPose extends YogaPose {
  id: string;
  createdBy: string;
  createdAt: string;
  isCustom: true;
}

// Get all custom poses for a user
export function getCustomPoses(username: string): CustomPose[] {
  if (typeof window === 'undefined') return [];
  const key = `yogi_custom_poses_${username}`;
  const poses = localStorage.getItem(key);
  return poses ? JSON.parse(poses) : [];
}

// Save a custom pose
export function saveCustomPose(username: string, pose: Omit<CustomPose, 'createdBy' | 'createdAt' | 'isCustom'>): void {
  if (typeof window === 'undefined') return;
  const customPoses = getCustomPoses(username);
  const customPose: CustomPose = {
    ...pose,
    createdBy: username,
    createdAt: new Date().toISOString(),
    isCustom: true,
  };
  
  // Update if exists, otherwise add new
  const existingIndex = customPoses.findIndex(p => p.id === pose.id);
  if (existingIndex >= 0) {
    customPoses[existingIndex] = customPose;
  } else {
    customPoses.push(customPose);
  }
  
  const key = `yogi_custom_poses_${username}`;
  localStorage.setItem(key, JSON.stringify(customPoses));
}

// Delete a custom pose
export function deleteCustomPose(username: string, poseId: string): void {
  if (typeof window === 'undefined') return;
  const customPoses = getCustomPoses(username);
  const filtered = customPoses.filter(p => p.id !== poseId);
  const key = `yogi_custom_poses_${username}`;
  localStorage.setItem(key, JSON.stringify(filtered));
}

