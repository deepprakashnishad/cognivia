import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import TopicCard from '../../components/TopicCard';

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
  questionsCount?: number;
}

const Topics: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  useEffect(() => {
    const fetchTopics = async () => {
      setLoading(true);
      setError('');
      try {
        const api = (await import('../../services/api')).default;
        
        // Fetch all topics
        const response = await api.get('/api/topics');
        setTopics(response.data.topics || []);
      } catch (err: any) {
        console.error('Topics fetch error:', err);
        setError('Failed to load topics');
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  // Get unique domains
  const allDomains = ['All', ...Array.from(new Set(topics.flatMap(t => t.domain)))];

  // Filter topics by domain
  const filteredTopics = selectedDomain === 'All' 
    ? topics 
    : topics.filter(t => t.domain.includes(selectedDomain));

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading topics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-primary mb-2">Error</h2>
          <p className="text-secondary mb-6">{error}</p>
          <Link to="/student/dashboard" className="btn-primary">
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <Link 
                to="/student/dashboard" 
                className="text-sm text-primary hover:text-primary-dark mb-2 inline-flex items-center"
              >
                ← Back to Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-primary">Cognitive Skills Topics</h1>
              <p className="text-secondary mt-2">
                Explore all available cognitive skills to develop your problem-solving abilities
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Domain Filter */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-6">
          <h3 className="text-sm font-semibold text-secondary mb-3">Filter by Domain</h3>
          <div className="flex flex-wrap gap-2">
            {allDomains.map(domain => (
              <button
                key={domain}
                onClick={() => setSelectedDomain(domain)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedDomain === domain
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-secondary hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {domain}
              </button>
            ))}
          </div>
        </div>

        {/* Topics Grid */}
        {filteredTopics.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-primary mb-2">No topics found</h3>
            <p className="text-secondary">
              {selectedDomain === 'All' 
                ? 'No topics are available yet.' 
                : `No topics found in the ${selectedDomain} domain.`}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTopics.map(topic => (
              <TopicCard
                key={topic.id}
                {...topic}
                variant="full"
              />
            ))}
          </div>
        )}

        {/* Stats Summary */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-semibold text-primary mb-4">Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{filteredTopics.length}</div>
              <div className="text-sm text-secondary mt-1">
                {selectedDomain === 'All' ? 'Total Topics' : `${selectedDomain} Topics`}
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">{allDomains.length - 1}</div>
              <div className="text-sm text-secondary mt-1">Domains</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {filteredTopics.reduce((sum, t) => sum + (t.questionsCount || 0), 0)}
              </div>
              <div className="text-sm text-secondary mt-1">Total Questions</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topics;
