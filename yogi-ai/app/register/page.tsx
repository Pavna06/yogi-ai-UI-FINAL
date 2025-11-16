'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUserByUsername, saveUser, setCurrentUser } from '../lib/storage';
import Link from 'next/link';
import Image from 'next/image';

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  // Step 1: Credentials
  const [credentials, setCredentials] = useState({
    username: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // Step 2: Profile
  const [profile, setProfile] = useState({
    height: '',
    weight: '',
    gender: '',
    level: 'beginner' as 'beginner' | 'intermediate' | 'advanced',
    specializations: [] as string[],
  });

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (credentials.password !== credentials.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (credentials.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    // Check if username exists
    if (getUserByUsername(credentials.username)) {
      setError('Username already exists. Please choose another one.');
      return;
    }

    setStep(2);
  };

  const handleSpecializationToggle = (spec: string) => {
    setProfile((prev) => ({
      ...prev,
      specializations: prev.specializations.includes(spec)
        ? prev.specializations.filter((s) => s !== spec)
        : [...prev.specializations, spec],
    }));
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!profile.height || !profile.weight || !profile.gender) {
      setError('Please fill in all required fields');
      return;
    }

    // Create user
    const user = {
      ...credentials,
      height: parseFloat(profile.height),
      weight: parseFloat(profile.weight),
      gender: profile.gender,
      level: profile.level,
      specializations: profile.specializations,
      streak: 0,
      lastPracticeDate: '',
      streakPaused: false,
      streakPauseEndDate: null,
      weeklyStats: {
        caloriesBurned: 0,
        timeSpent: 0,
        dates: [],
      },
    };

    saveUser(user);
    setCurrentUser(user.username);
    router.push('/main');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50 flex items-center justify-center px-4 py-12 relative overflow-hidden">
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

      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-orange-100 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 bg-clip-text text-transparent mb-2">
            Yogi AI
          </h1>
          <p className="text-black">Create your account</p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div
              className={`h-2 w-16 rounded-full ${
                step === 1 ? 'bg-orange-600' : 'bg-green-500'
              }`}
            />
            <div
              className={`h-2 w-16 rounded-full ${
                step === 2 ? 'bg-orange-600' : 'bg-gray-300'
              }`}
            />
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleStep1Submit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Username *
              </label>
              <input
                type="text"
                value={credentials.username}
                onChange={(e) =>
                  setCredentials({ ...credentials, username: e.target.value })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="Choose a username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Email *
              </label>
              <input
                type="email"
                value={credentials.email}
                onChange={(e) =>
                  setCredentials({ ...credentials, email: e.target.value })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="your.email@example.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                value={credentials.phone}
                onChange={(e) =>
                  setCredentials({ ...credentials, phone: e.target.value })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Password *
              </label>
              <input
                type="password"
                value={credentials.password}
                onChange={(e) =>
                  setCredentials({ ...credentials, password: e.target.value })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="At least 6 characters"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Confirm Password *
              </label>
              <input
                type="password"
                value={credentials.confirmPassword}
                onChange={(e) =>
                  setCredentials({
                    ...credentials,
                    confirmPassword: e.target.value,
                  })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="Confirm your password"
              />
            </div>

            <button
              type="submit"
              className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all font-semibold shadow-lg"
            >
              Next: Profile Information
            </button>
          </form>
        ) : (
          <form onSubmit={handleStep2Submit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Current Height (cm) *
              </label>
              <input
                type="number"
                value={profile.height}
                onChange={(e) =>
                  setProfile({ ...profile, height: e.target.value })
                }
                required
                min="100"
                max="250"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="170"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Current Weight (kg) *
              </label>
              <input
                type="number"
                value={profile.weight}
                onChange={(e) =>
                  setProfile({ ...profile, weight: e.target.value })
                }
                required
                min="30"
                max="200"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black placeholder:text-gray-500"
                placeholder="70"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Gender *
              </label>
              <select
                value={profile.gender}
                onChange={(e) =>
                  setProfile({ ...profile, gender: e.target.value })
                }
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent text-black"
              >
                <option value="" className="text-black">Select gender</option>
                <option value="male" className="text-black">Male</option>
                <option value="female" className="text-black">Female</option>
                <option value="other" className="text-black">Other</option>
                <option value="prefer-not-to-say" className="text-black">Prefer not to say</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Level *
              </label>
              <div className="space-y-2">
                {(['beginner', 'intermediate', 'advanced'] as const).map(
                  (level) => (
                    <label
                      key={level}
                      className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                    >
                      <input
                        type="radio"
                        name="level"
                        value={level}
                        checked={profile.level === level}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            level: e.target.value as typeof profile.level,
                          })
                        }
                        className="mr-3 text-orange-600 focus:ring-orange-600"
                      />
                      <span className="capitalize text-black">{level}</span>
                    </label>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Specialization (Select all that apply)
              </label>
              <div className="space-y-2">
                {[
                  'Core Strength and Balance',
                  'Flexibility',
                  'Focus',
                  'Stress Reduction',
                  'Better Sleep',
                ].map((spec) => (
                  <label
                    key={spec}
                    className="flex items-center p-3 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={profile.specializations.includes(spec)}
                      onChange={() => handleSpecializationToggle(spec)}
                      className="mr-3 text-orange-600 focus:ring-orange-600 rounded"
                    />
                    <span className="text-black">{spec}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex space-x-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all font-semibold"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all font-semibold shadow-lg"
              >
                Complete Registration
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center">
          <p className="text-black">
            Already have an account?{' '}
            <Link
              href="/login"
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Login here
            </Link>
          </p>
        </div>

        <div className="mt-4 text-center">
          <Link
            href="/"
            className="text-black hover:text-gray-700 text-sm"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}

