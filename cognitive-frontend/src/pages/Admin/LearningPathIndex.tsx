/**
 * LearningPath Index Page
 * 
 * Overview of all learning paths with management options
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { fetchLearningPaths } from '../../services/learningPathService';
import { EmptyState, LoadingSpinner } from '../../components/common';
import type { LearningPath } from '../../types/learningPath.types';

const LearningPathIndex: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [learningPaths, setLearningPaths] = useState<LearningPath[]>([]);
  const [filteredPaths, setFilteredPaths] = useState<LearningPath[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');

  // Load learning paths on mount
  useEffect(() => {
    loadLearningPaths();
  }, []);

  // Filter paths when search or filters change
  useEffect(() => {
    filterPaths();
  }, [searchQuery, selectedSubject, selectedGrade, learningPaths]);

  const loadLearningPaths = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchLearningPaths();
      setLearningPaths(data);
      setFilteredPaths(data);
    } catch (err) {
      console.error('Failed to load learning paths:', err);
      setError('Failed to load learning paths. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const filterPaths = () => {
    let filtered = [...learningPaths];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (path) =>
          path.name.toLowerCase().includes(query) ||
          path.subject.toLowerCase().includes(query) ||
          (path.description && path.description.toLowerCase().includes(query))
      );
    }

    // Filter by subject
    if (selectedSubject) {
      filtered = filtered.filter(
        (path) => path.subject.toLowerCase() === selectedSubject.toLowerCase()
      );
    }

    // Filter by grade
    if (selectedGrade) {
      filtered = filtered.filter((path) => path.grade === selectedGrade);
    }

    setFilteredPaths(filtered);
  };

  const getTopicCount = (path: LearningPath): number => {
    return path.topics?.length || 0;
  };

  // Get unique subjects and grades for filters
  const subjects = Array.from(new Set(learningPaths.map((p) => p.subject)));
  const grades = Array.from(new Set(learningPaths.map((p) => p.grade)));

  if (isLoading) {
    return <LoadingSpinner size="lg" message="Loading learning paths..." />;
  }

  if (error) {
    return (
      <EmptyState
        title="Error Loading Data"
        description={error}
        actionLabel="Try Again"
        onAction={loadLearningPaths}
        icon={
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-24 w-24 text-red-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Learning Paths</h1>
          <p className="text-gray-600 mt-1">Manage and create learning paths for students</p>
        </div>
        <Link
          to="/admin/learning-path/builder"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center gap-2 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create New Path
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search learning paths..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
            />
          </div>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">All Subjects</option>
            {subjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          >
            <option value="">All Grades</option>
            {grades.map((grade) => (
              <option key={grade} value={grade}>
                Grade {grade}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Learning Paths List */}
      {filteredPaths.length === 0 ? (
        <EmptyState
          title={searchQuery || selectedSubject || selectedGrade ? 'No Matches Found' : 'No Learning Paths Yet'}
          description={
            searchQuery || selectedSubject || selectedGrade
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first learning path'
          }
          actionLabel={searchQuery || selectedSubject || selectedGrade ? undefined : 'Create Learning Path'}
          actionLink={searchQuery || selectedSubject || selectedGrade ? undefined : '/admin/learning-path/builder'}
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-24 w-24 mx-auto text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPaths.map((path) => (
            <div key={path.id} className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">{path.name}</h3>
                  <div className="flex gap-2 mb-3">
                    <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                      {path.subject}
                    </span>
                    <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">
                      Grade {path.grade}
                    </span>
                  </div>
                  {path.description && (
                    <p className="text-sm text-gray-600 line-clamp-2 mb-3">
                      {path.description}
                    </p>
                  )}
                </div>
                {path.isActive && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded">
                    Active
                  </span>
                )}
              </div>

              <div className="border-t pt-4 mb-4">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>{getTopicCount(path)} Topics</span>
                  {path.difficulty && (
                    <span className="capitalize">{path.difficulty}</span>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <Link
                  to={`/admin/learning-path/edit/${path.id}`}
                  className="flex-1 px-4 py-2 border-2 border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-medium transition-colors text-center"
                >
                  Edit
                </Link>
                <Link
                  to={`/admin/learning-path/view/${path.id}`}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors text-center"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LearningPathIndex;
