'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, initializeDefaultReviews, getReviews, addReview } from './lib/storage';
import Link from 'next/link';
import Image from 'next/image';

export default function Dashboard() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [activeSection, setActiveSection] = useState<'benefits' | 'reviews' | 'about' | 'contact'>('benefits');

  useEffect(() => {
    initializeDefaultReviews();
    const user = getCurrentUser();
    setCurrentUser(user);
  }, []);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('yogi_current_user');
      setCurrentUser(null);
    }
  };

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
      <header className="bg-white/95 backdrop-blur-md shadow-sm sticky top-0 z-50 border-b border-orange-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center gap-4">
            {/* Logo */}
            <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 bg-clip-text text-transparent">
              Yogi AI
            </h1>
            
            {/* Navigation Items */}
            <nav className="flex items-center gap-6 flex-1 justify-center">
              <button
                onClick={() => setActiveSection('benefits')}
                className={`px-3 py-2 font-medium text-sm transition-colors rounded-lg ${
                  activeSection === 'benefits'
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Benefits
              </button>
              <button
                onClick={() => setActiveSection('reviews')}
                className={`px-3 py-2 font-medium text-sm transition-colors rounded-lg ${
                  activeSection === 'reviews'
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Reviews
              </button>
              <button
                onClick={() => setActiveSection('about')}
                className={`px-3 py-2 font-medium text-sm transition-colors rounded-lg ${
                  activeSection === 'about'
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                About Us
              </button>
              <button
                onClick={() => setActiveSection('contact')}
                className={`px-3 py-2 font-medium text-sm transition-colors rounded-lg ${
                  activeSection === 'contact'
                    ? 'text-orange-600 bg-orange-50'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                Contact Us
              </button>
            </nav>

            {/* Login/Auth Section */}
            <div className="flex items-center gap-4">
              {currentUser ? (
                <>
                  <span className="text-gray-700 font-medium hidden sm:inline">Welcome, {currentUser.username}!</span>
                  <Link
                    href="/main"
                    className="px-4 py-2 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all"
                  >
                    Go to Practice
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-all"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  className="px-6 py-2 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all shadow-lg"
                >
                  Login / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeSection === 'benefits' && <BenefitsSection />}
        {activeSection === 'reviews' && <ReviewsSection />}
        {activeSection === 'about' && <AboutSection />}
        {activeSection === 'contact' && <ContactSection />}
      </main>
    </div>
  );
}

function BenefitsSection() {
  return (
    <div className="space-y-12">
      {/* Why Yoga is Necessary */}
      <section className="bg-gradient-to-br from-orange-50 via-white to-green-50 rounded-2xl shadow-xl p-8 border-l-4 border-orange-600">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Yoga is Necessary</h2>
        <div className="space-y-6 text-gray-700">
          <p className="text-lg leading-relaxed">
            In today's fast-paced world, where stress, sedentary lifestyles, and mental health challenges are increasingly prevalent, yoga has become not just a luxury, but a necessity for maintaining holistic well-being. Yoga offers a comprehensive approach to health that addresses the interconnectedness of body, mind, and spirit.
          </p>
          
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Addressing Modern Life Challenges</h3>
            <p className="mb-3 leading-relaxed">
              Modern life presents unique challenges that make yoga essential:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-orange-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Sedentary Lifestyle:</strong> Many people spend hours sitting at desks, leading to poor posture, muscle imbalances, and chronic pain. Yoga counteracts these effects by improving flexibility, strengthening core muscles, and promoting proper alignment.</span>
              </li>
              <li className="flex items-start">
                <span className="text-orange-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Chronic Stress:</strong> The constant pressure of work, relationships, and daily responsibilities creates chronic stress that affects both physical and mental health. Yoga's breathing techniques and mindfulness practices activate the parasympathetic nervous system, helping the body recover from stress responses.</span>
              </li>
              <li className="flex items-start">
                <span className="text-orange-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Mental Health Crisis:</strong> Rising rates of anxiety, depression, and burnout make yoga's mental health benefits crucial. Regular practice has been scientifically proven to reduce symptoms of anxiety and depression while improving overall emotional resilience.</span>
              </li>
              <li className="flex items-start">
                <span className="text-orange-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Disconnect from Body:</strong> In our digital age, people often lose touch with their physical bodies. Yoga reconnects individuals with their bodies, improving body awareness, proprioception, and the mind-body connection essential for overall health.</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Preventive Health Care</h3>
            <p className="mb-3 leading-relaxed">
              Yoga serves as a powerful form of preventive medicine:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-green-600 mr-3 text-xl font-bold">•</span>
                <span>Regular yoga practice can prevent many chronic diseases, including cardiovascular disease, diabetes, and osteoporosis, by improving circulation, metabolic function, and bone density.</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-3 text-xl font-bold">•</span>
                <span>It strengthens the immune system by reducing inflammation and stress hormones, making the body more resilient to illness.</span>
              </li>
              <li className="flex items-start">
                <span className="text-green-600 mr-3 text-xl font-bold">•</span>
                <span>Yoga helps maintain mobility and flexibility as we age, preventing the stiffness and pain that often come with aging.</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">Holistic Approach to Wellness</h3>
            <p className="mb-3 leading-relaxed">
              Unlike many forms of exercise that focus solely on physical fitness, yoga addresses the whole person:
            </p>
            <ul className="space-y-3">
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Physical:</strong> Improves strength, flexibility, balance, and cardiovascular health</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Mental:</strong> Reduces stress, anxiety, and depression while improving focus and cognitive function</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Emotional:</strong> Enhances emotional regulation, self-awareness, and resilience</span>
              </li>
              <li className="flex items-start">
                <span className="text-blue-600 mr-3 text-xl font-bold">•</span>
                <span><strong>Spiritual:</strong> Provides a sense of purpose, connection, and inner peace</span>
              </li>
            </ul>
          </div>

          <div className="bg-white/60 rounded-lg p-6 mt-6">
            <p className="text-lg leading-relaxed font-medium text-gray-800">
              Yoga is not just an exercise—it's a lifestyle practice that equips individuals with tools to navigate life's challenges with greater ease, resilience, and well-being. In an era where health issues are increasingly complex and interconnected, yoga's holistic approach makes it not just beneficial, but necessary for optimal health and quality of life.
            </p>
          </div>
        </div>
      </section>

      {/* Physical Health Benefits */}
      <section className="bg-white rounded-2xl shadow-xl p-8 border-l-4 border-orange-600">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Physical Health Benefits</h2>
        <ul className="space-y-4 text-gray-700">
          <li className="flex items-start">
            <span className="text-orange-600 mr-3 text-xl">•</span>
            <span>Yoga improves flexibility, muscle strength, and body awareness, which can help prevent injuries and support overall physical fitness.</span>
          </li>
          <li className="flex items-start">
            <span className="text-orange-600 mr-3 text-xl">•</span>
            <span>It enhances cardiovascular function by lowering blood pressure, improving lipid profiles, and increasing blood flow, which can reduce the risk of heart disease.</span>
          </li>
          <li className="flex items-start">
            <span className="text-orange-600 mr-3 text-xl">•</span>
            <span>Yoga may help manage chronic pain, including lower back pain, neck pain, and arthritis, and can also aid in weight management.</span>
          </li>
          <li className="flex items-start">
            <span className="text-orange-600 mr-3 text-xl">•</span>
            <span>Studies show yoga can improve lung function and respiratory health, making it beneficial for people with asthma and other respiratory conditions.</span>
          </li>
        </ul>
      </section>

      {/* Mental Health Benefits */}
      <section className="bg-white rounded-2xl shadow-xl p-8 border-l-4 border-green-600">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Mental Health Benefits</h2>
        <ul className="space-y-4 text-gray-700">
          <li className="flex items-start">
            <span className="text-green-600 mr-3 text-xl">•</span>
            <span>Yoga is effective in reducing stress, anxiety, and depression by calming the nervous system and lowering cortisol (the stress hormone).</span>
          </li>
          <li className="flex items-start">
            <span className="text-green-600 mr-3 text-xl">•</span>
            <span>Regular practice can improve sleep quality, reduce insomnia, and promote a sense of calm and well-being.</span>
          </li>
          <li className="flex items-start">
            <span className="text-green-600 mr-3 text-xl">•</span>
            <span>Yoga increases self-awareness, self-esteem, and emotional resilience, which can help individuals manage mental health conditions and improve their quality of life.</span>
          </li>
        </ul>
      </section>

      {/* Neurobiological Effects */}
      <section className="bg-white rounded-2xl shadow-xl p-8 border-l-4 border-blue-600">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">Neurobiological and Long-Term Effects</h2>
        <ul className="space-y-4 text-gray-700">
          <li className="flex items-start">
            <span className="text-blue-600 mr-3 text-xl">•</span>
            <span>Yoga has been shown to positively affect brain structure and function, including increased gray matter and improved cerebral blood flow.</span>
          </li>
          <li className="flex items-start">
            <span className="text-blue-600 mr-3 text-xl">•</span>
            <span>Long-term yoga practice can lead to better autonomic balance, improved mood, and enhanced overall well-being.</span>
          </li>
        </ul>
      </section>

      {/* App Benefits */}
      <section className="bg-gradient-to-r from-orange-600 via-blue-600 to-green-600 rounded-2xl shadow-xl p-8 text-white relative overflow-hidden">
        <h2 className="text-3xl font-bold mb-6">Why is our app beneficial?</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-xl font-semibold mb-3">Posture Correction Benefit</h3>
            <p className="mb-2">Scientific studies emphasize the importance of correct yoga postures (asanas) to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Prevent injuries and musculoskeletal strain.</li>
              <li>Maximize physical benefits such as improved flexibility, strength, alignment, and balance.</li>
              <li>Improve body awareness and proprioception, which are linked to better self-regulation and mental focus.</li>
            </ul>
            <p className="mt-3">Your app's real-time posture correction helps practitioners achieve safer and more effective practice, which can increase the physical health benefits noted in research.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-3">Breath Tracking Advantage</h3>
            <p className="mb-2">Breath regulation (pranayama) is a core component of yoga shown to:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Regulate the autonomic nervous system, reducing stress responses and cortisol levels.</li>
              <li>Improve cardiovascular and respiratory function.</li>
              <li>Enhance mental calmness, reduce anxiety, and improve sleep.</li>
            </ul>
            <p className="mt-3">By tracking breaths per minute, your app supports users in effectively monitoring and improving their breathing patterns during yoga, amplifying stress reduction and physiological balance benefits documented in studies.</p>
          </div>

          <div>
            <h3 className="text-xl font-semibold mb-3">Overall Scientific Alignment</h3>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li>Your app fosters precision in practice that supports muscle strength, flexibility, cardiovascular health, and cognitive calmness.</li>
              <li>By integrating posture and breath feedback, it promotes the neurobiological and psychological benefits of yoga more reliably than unguided practice.</li>
              <li>It aids behavioral adherence and quality of yoga practice, which are critical for long-term health improvements shown in research.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function ReviewsSection() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    setReviews(getReviews());
    setCurrentUser(getCurrentUser());
  }, []);

  const handleSubmitReview = () => {
    if (!newReview.comment.trim() || !currentUser) return;
    
    const review = {
      id: Date.now().toString(),
      username: currentUser.username,
      rating: newReview.rating,
      comment: newReview.comment,
      date: new Date().toISOString(),
    };
    
    addReview(review);
    setReviews(getReviews());
    setNewReview({ rating: 5, comment: '' });
  };

  return (
    <div className="space-y-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">User Reviews</h2>
      
      {/* Add Review Form */}
      {currentUser && (
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-semibold mb-4">Write a Review</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Rating</label>
              <select
                value={newReview.rating}
                onChange={(e) => setNewReview({ ...newReview, rating: parseInt(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
              >
                {[5, 4, 3, 2, 1].map(r => (
                  <option key={r} value={r}>{r} Star{r > 1 ? 's' : ''}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Comment</label>
              <textarea
                value={newReview.comment}
                onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
                placeholder="Share your experience..."
              />
            </div>
            <button
              onClick={handleSubmitReview}
              className="px-6 py-2 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all"
            >
              Submit Review
            </button>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-600">
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-semibold text-gray-900">{review.username}</h4>
              <div className="flex text-yellow-400">
                {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
              </div>
            </div>
            <p className="text-gray-700 mb-3">{review.comment}</p>
            <p className="text-sm text-gray-500">
              {new Date(review.date).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function AboutSection() {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">About Us</h2>
      <div className="space-y-6 text-gray-700">
        <p className="text-lg leading-relaxed">
          Welcome to Yogi AI, your personal yoga companion powered by cutting-edge technology. 
          We combine the ancient wisdom of yoga with modern AI to help you achieve your wellness goals.
        </p>
        <p className="text-lg leading-relaxed">
          Our mission is to make yoga accessible to everyone, regardless of their experience level. 
          Through real-time posture correction and breath tracking, we ensure that every practice 
          session is safe, effective, and transformative.
        </p>
        <p className="text-lg leading-relaxed">
          Yogi AI is backed by scientific research and designed to maximize both physical and mental 
          health benefits. Whether you're a beginner or an advanced practitioner, our app adapts to 
          your needs and helps you progress on your yoga journey.
        </p>
        <div className="mt-8 p-6 bg-gradient-to-r from-orange-50 via-white to-green-50 rounded-lg border-2 border-orange-200">
          <h3 className="text-xl font-semibold text-gray-900 mb-3">Our Features</h3>
          <ul className="space-y-2 text-gray-700">
            <li className="flex items-center">
              <span className="text-orange-600 mr-2">✓</span>
              Real-time posture correction using AI
            </li>
            <li className="flex items-center">
              <span className="text-green-600 mr-2">✓</span>
              Breath tracking and guidance
            </li>
            <li className="flex items-center">
              <span className="text-blue-600 mr-2">✓</span>
              Personalized yoga plans
            </li>
            <li className="flex items-center">
              <span className="text-orange-600 mr-2">✓</span>
              Progress tracking and statistics
            </li>
            <li className="flex items-center">
              <span className="text-green-600 mr-2">✓</span>
              Streak tracking to maintain consistency
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ContactSection() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you for your message! We will get back to you soon.');
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Contact Us</h2>
      <div className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Get in Touch</h3>
          <p className="text-gray-700 mb-6">
            Have questions or feedback? We'd love to hear from you! Fill out the form 
            or reach us through the contact information below.
          </p>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900">Email</h4>
              <p className="text-gray-600">support@yogiai.com</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Phone</h4>
              <p className="text-gray-600">+1 (555) 123-4567</p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900">Address</h4>
              <p className="text-gray-600">123 Wellness Street<br />Mindful City, MC 12345</p>
            </div>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
            <textarea
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              required
              rows={5}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-600 focus:border-transparent"
            />
          </div>
          <button
            type="submit"
            className="w-full px-6 py-3 bg-gradient-to-r from-orange-600 to-green-600 text-white rounded-lg hover:from-orange-700 hover:to-green-700 transition-all"
          >
            Send Message
          </button>
        </form>
      </div>
    </div>
  );
}
