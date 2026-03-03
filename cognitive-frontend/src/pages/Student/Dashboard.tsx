import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { STUDENT_ROUTES } from '../../constants/routes';
import TopicCard from '../../components/TopicCard';
import { gradeCodeToLabel, type GradeCode } from '../../constants/grading';

interface StudentProfile {
  userId: string;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  grade: GradeCode;
  school?: string;
  board?: string;
  academicYear?: string;
  favoriteSubject?: string;
  learningPreferences?: string[];
  preferredLanguage?: string;
  guardianContact?: any;
  emergencyContact?: any;
  enrollmentDate?: string;
  status: string;
  accommodations?: string[];
  interests?: string[];
  timezone?: string;
  avatarUrl?: string;
  bio?: string;
  lastActiveAt?: string;
  metadata?: any;
}

interface Topic {
  id: string;
  name: string;
  slug: string;
  description: string;
  domain: string[];
  gradeRange: {
    min: number;
    max: number;
  };
  difficultyRange: {
    min: number;
    max: number;
  };
  icon?: string;
  color?: string;
  questionsCount: number;
}

const StudentDashboard: React.FC = () => {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const api = (await import('../../services/api')).default;
        
        // Fetch profile
        const profileResponse = await api.get('/api/student/profile');
        const studentProfile = profileResponse.data.student;
        setProfile(studentProfile);
        
        // Fetch topics for student's grade
        const topicsResponse = await api.get(`/api/topics/grade/${studentProfile.grade}`, {
          params: { limit: 5 }
        });
        setTopics(topicsResponse.data.topics || []);
      } catch (err: any) {
        console.error('Dashboard data fetch error:', err);
        setError('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <div className="flex items-start">
            <svg className="w-6 h-6 text-red-600 mt-0.5 mr-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <div>
              <h3 className="text-red-800 font-semibold mb-1">Error Loading Dashboard</h3>
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) return <div className="p-8 text-center text-secondary">No profile found.</div>;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-1">Welcome back, {profile.fullName.split(' ')[0]}!</h1>
              <p className="text-primary-light">{gradeCodeToLabel(profile.grade)} • {profile.school || 'Student'}</p>
            </div>
            <div className="hidden md:block">
              {profile.avatarUrl ? (
                <img src={profile.avatarUrl} alt="Avatar" className="w-16 h-16 rounded-full border-4 border-white shadow-md" />
              ) : (
                <div className="w-16 h-16 rounded-full bg-white text-primary flex items-center justify-center text-2xl font-bold shadow-md">
                  {profile.fullName.charAt(0)}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-secondary">Topics Available</p>
                <p className="text-2xl font-bold text-primary">{topics.length}</p>
              </div>
            </div>
          </div>

          <div className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-secondary">Questions Solved</p>
                <p className="text-2xl font-bold text-primary">0</p>
              </div>
            </div>
          </div>

          <div className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm text-secondary">Current Streak</p>
                <p className="text-2xl font-bold text-primary">0 days</p>
              </div>
            </div>
          </div>
        </div>

        {/* Topics Section */}
        <div className="card mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-primary mb-1">{gradeCodeToLabel(profile.grade)} Topics</h2>
              <p className="text-secondary text-sm">Start learning with personalized content</p>
            </div>
            <Link 
              to={STUDENT_ROUTES.TOPICS}
              className="btn btn-outline hover:bg-primary hover:text-white transition-colors"
            >
              View All Topics
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topics.slice(0, 5).map((topic) => (
              <TopicCard
                key={topic.id}
                {...topic}
                variant="compact"
              />
            ))}
          </div>
        </div>

        {/* Profile Summary */}
        <div className="card">
          <h2 className="text-2xl font-bold text-primary mb-6">Your Profile</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-secondary mb-1">School</p>
              <p className="text-primary font-medium">{profile.school || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-secondary mb-1">Board</p>
              <p className="text-primary font-medium">{profile.board || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-secondary mb-1">Academic Year</p>
              <p className="text-primary font-medium">{profile.academicYear || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-secondary mb-1">Favorite Subject</p>
              <p className="text-primary font-medium">{profile.favoriteSubject || 'Not specified'}</p>
            </div>
            <div>
              <p className="text-sm text-secondary mb-1">Language</p>
              <p className="text-primary font-medium">{profile.preferredLanguage?.toUpperCase() || 'EN'}</p>
            </div>
            <div>
              <p className="text-sm text-secondary mb-1">Status</p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                profile.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {profile.status}
              </span>
            </div>
            {profile.interests && profile.interests.length > 0 && (
              <div className="md:col-span-2 lg:col-span-3">
                <p className="text-sm text-secondary mb-2">Interests</p>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, idx) => (
                    <span key={idx} className="px-3 py-1 bg-primary-light text-primary-dark text-sm rounded-full">
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
