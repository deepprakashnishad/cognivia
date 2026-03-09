/**
 * LearningPathView Page
 * 
 * Read-only view of a learning path
 * No editing allowed - purely informational
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchLearningPathById } from '../../services/learningPathService';
import type { LearningPath } from '../../types/learningPath.types';
import { LoadingSpinner } from '../../components/common';

const LearningPathView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [learningPath, setLearningPath] = useState<LearningPath | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadLearningPath(id);
    }
  }, [id]);

  const loadLearningPath = async (pathId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchLearningPathById(pathId);
      setLearningPath(data);
    } catch (err) {
      console.error('Failed to load learning path:', err);
      setError('Failed to load learning path');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading learning path..." />;
  }

  if (error || !learningPath) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-md p-8 text-center">
            <div className="text-red-500 mb-4">
              <svg className="h-16 w-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-600 mb-6">{error || 'Learning path not found'}</p>
            <button
              onClick={() => navigate('/admin/learning-path')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Back to Learning Paths
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <button
              onClick={() => navigate('/admin/learning-path')}
              className="text-blue-600 hover:text-blue-700 mb-2 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Learning Paths
            </button>
            <h1 className="text-3xl font-bold text-gray-900">View Learning Path</h1>
            <p className="text-gray-600 mt-1">Read-only view</p>
          </div>
          <button
            onClick={() => navigate(`/admin/learning-path/edit/${id}`)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit
          </button>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-md p-6">
          {/* Path Details */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Details</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Name</label>
                <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                  {learningPath.name}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Subject</label>
                  <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    {learningPath.subject}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Grade</label>
                  <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    {learningPath.grade}
                  </div>
                </div>
              </div>

              {learningPath.description && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <div className="px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg text-gray-900">
                    {learningPath.description}
                  </div>
                </div>
              )}

              <div className="flex gap-4">
                {learningPath.isActive !== undefined && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                    <span className={`px-3 py-2 rounded-lg text-sm font-semibold inline-block ${
                      learningPath.isActive 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {learningPath.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                )}
                {learningPath.difficulty && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Difficulty</label>
                    <span className="px-3 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-semibold inline-block capitalize">
                      {learningPath.difficulty}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Topics Section */}
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">
              Topics
              {learningPath.topics && learningPath.topics.length > 0 && (
                <span className="ml-2 text-sm font-normal text-gray-600">
                  ({learningPath.topics.length})
                </span>
              )}
            </h2>

            {!learningPath.topics || learningPath.topics.length === 0 ? (
              <div className="text-center py-12 text-gray-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 mx-auto mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p>No topics in this learning path</p>
              </div>
            ) : (
              <div className="space-y-3">
                {learningPath.topics.map((topic, index) => (
                  <div
                    key={topic.id || index}
                    className="flex items-center gap-4 p-4 bg-gray-50 border border-gray-200 rounded-lg"
                  >
                    {/* Order Number */}
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                      {index + 1}
                    </div>

                    {/* Topic Icon */}
                    {topic.icon && (
                      <span className="text-2xl flex-shrink-0">{topic.icon}</span>
                    )}

                    {/* Topic Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1">{topic.name}</h3>
                      {topic.description && (
                        <p className="text-sm text-gray-600 line-clamp-2">{topic.description}</p>
                      )}
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {topic.domain && (
                          Array.isArray(topic.domain) ? (
                            topic.domain.map((d, idx) => (
                              <span key={idx} className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                                {d}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs px-2 py-1 bg-purple-100 text-purple-700 rounded">
                              {topic.domain}
                            </span>
                          )
                        )}
                        {topic.gradeRange && (
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                            Grade {topic.gradeRange.min}-{topic.gradeRange.max}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathView;
