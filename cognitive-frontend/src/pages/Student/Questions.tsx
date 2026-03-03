import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { STUDENT_ROUTES } from '../../constants/routes';
import GenerateQuestionButton from '../../components/GenerateQuestionButton';
import QuestionCard from '../../components/QuestionCard';
import { gradeCodeToLabel } from '../../constants/grading';
import type { QuestionCardData } from '../../components/QuestionCard';

// Re-use the canonical QuestionCardData type so field names stay in sync
type Question = QuestionCardData;

interface Topic {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

const Questions: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const topicId = searchParams.get('topicId');
  const grade = searchParams.get('grade');
  const subTopic = searchParams.get('subTopic');
  const currentPage = parseInt(searchParams.get('page') || '1');

  const [questions, setQuestions] = useState<Question[]>([]);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 20,
    totalPages: 0,
    hasNext: false,
    hasPrev: false,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchQuestions = async () => {
      setLoading(true);
      setError('');
      try {
        const api = (await import('../../services/api')).default;

        // Fetch topic details if topicId provided
        if (topicId) {
          const topicResponse = await api.get(`/api/topics/${topicId}`);
          setTopic(topicResponse.data.topic);
        }

        // Build query params
        const params: any = { page: currentPage, limit: 20 };
        if (topicId) params.topicId = topicId;
        if (grade) params.grade = grade;
        if (subTopic) params.subTopic = subTopic;

        // Fetch questions
        const questionsResponse = await api.get('/api/questions', { params });
        setQuestions(questionsResponse.data.questions || []);
        setPagination(questionsResponse.data.pagination || pagination);
      } catch (err: any) {
        console.error('Questions fetch error:', err);
        setError('Failed to load questions');
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [topicId, grade, subTopic, currentPage]);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', newPage.toString());
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-primary mb-2">Error</h2>
          <p className="text-secondary mb-6">{error}</p>
          <Link to={STUDENT_ROUTES.TOPICS} className="btn-primary">
            Back to Topics
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <Link 
            to={topic?.id ? `/student/topics/${topic.id}` : STUDENT_ROUTES.TOPICS}
            className="text-sm text-primary hover:text-primary-dark mb-3 inline-flex items-center"
          >
            ← Back {topic ? `to ${topic.name}` : 'to Topics'}
          </Link>
          
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {topic?.icon && (
                  <div 
                    className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center text-xl sm:text-2xl flex-shrink-0"
                    style={{ backgroundColor: `${topic.color}20`, color: topic.color }}
                  >
                    {topic.icon}
                  </div>
                )}
                <h1 className="text-2xl sm:text-3xl font-bold text-primary">
                  {subTopic || 'All Questions'}
                </h1>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                {topic && (
                  <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-secondary">
                    {topic.name}
                  </span>
                )}
                {grade && (
                  <span className="px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400">
                    {gradeCodeToLabel(grade)}
                  </span>
                )}
              </div>
            </div>
            <GenerateQuestionButton
              topicId={topicId}
              grade={grade}
              subTopic={subTopic}
            />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {questions.length === 0 ? (
          <GenerateQuestionButton
            topicId={topicId}
            grade={grade}
            subTopic={subTopic}
            variant="empty-state"
          />
        ) : (
          <>
            {/* Questions Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 sm:p-6 mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-primary mb-1">
                    {pagination.total} Question{pagination.total !== 1 ? 's' : ''} Available
                  </h2>
                  <p className="text-sm text-secondary">
                    Showing {((pagination.page - 1) * pagination.limit) + 1} - {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total}
                  </p>
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
              {questions.map((question) => (
                <QuestionCard
                  key={question.id}
                  question={question}
                  onClick={() => navigate(`/student/questions/${question.id}`)}
                />
              ))}
            </div>

            {/* Load More (placeholder for pagination) */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button 
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={!pagination.hasPrev}
                  className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  ← Previous
                </button>
                
                <div className="flex items-center gap-2">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.page <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.page >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.page - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => handlePageChange(pageNum)}
                        className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-secondary hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button 
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={!pagination.hasNext}
                  className="btn btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Questions;
