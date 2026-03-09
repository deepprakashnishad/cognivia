/**
 * Placement Page
 * 
 * Manage student learning path assignments
 */

import React, { useEffect, useState } from 'react';
import {
  fetchStudents,
  fetchStudentLearningPaths,
  removeLearningPathFromStudent,
  type Student,
  type StudentLearningPathAssignment,
} from '../../services/studentService';
import { fetchLearningPaths } from '../../services/learningPathService';
import type { LearningPath } from '../../types/learningPath.types';

const Placement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [assignedPaths, setAssignedPaths] = useState<StudentLearningPathAssignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPaths, setLoadingPaths] = useState(false);
  const [expandedPathId, setExpandedPathId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Load students on mount
  useEffect(() => {
    loadStudents();
  }, []);

  // Load learning paths when student is selected
  useEffect(() => {
    if (selectedStudent) {
      loadStudentPaths();
    }
  }, [selectedStudent]);

  const loadStudents = async () => {
    try {
      setLoading(true);
      const response = await fetchStudents();
      setStudents(response.data);
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStudentPaths = async () => {
    if (!selectedStudent) return;

    try {
      setLoadingPaths(true);
      const data = await fetchStudentLearningPaths(selectedStudent.id);
      setAssignedPaths(data);
    } catch (error) {
      console.error('Failed to load student learning paths:', error);
    } finally {
      setLoadingPaths(false);
    }
  };

  const handleRemovePath = async (assignmentId: string) => {
    if (!selectedStudent) return;

    if (!confirm('Are you sure you want to remove this learning path from the student?')) {
      return;
    }

    try {
      await removeLearningPathFromStudent(selectedStudent.id, assignmentId);
      // Reload paths
      await loadStudentPaths();
    } catch (error) {
      console.error('Failed to remove learning path:', error);
      alert('Failed to remove learning path. Please try again.');
    }
  };

  const toggleTopicsView = (pathId: string) => {
    setExpandedPathId(expandedPathId === pathId ? null : pathId);
  };

  const filteredStudents = students.filter(student =>
    student.fullName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Learning Paths</h1>
          <p className="text-gray-700 mt-1">Assign and manage learning paths for students</p>
        </div>
      </div>

      {/* Main Content - Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Student List */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-900 mb-3">Students</h2>
            {/* Search Box */}
            <div className="relative">
              <svg
                className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <input
                type="text"
                placeholder="Search students..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Student List */}
          <div className="overflow-y-auto max-h-[calc(100vh-280px)]">
            {loading ? (
              <div className="p-8 text-center text-gray-700">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                Loading students...
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="p-8 text-center text-gray-700">
                <svg
                  className="h-12 w-12 mx-auto mb-2 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                No students found
              </div>
            ) : (
              filteredStudents.map((student) => (
                <div
                  key={student.id}
                  onClick={() => setSelectedStudent(student)}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors hover:bg-blue-50 ${
                    selectedStudent?.id === student.id ? 'bg-blue-100 border-l-4 border-l-blue-600' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-semibold">
                      {student.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{student.fullName}</p>
                      <p className="text-xs text-gray-500">{student.grade}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Panel - Learning Paths */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md overflow-hidden">
          {!selectedStudent ? (
            <div className="p-12 text-center">
              <svg
                className="h-24 w-24 mx-auto mb-4 text-gray-300"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Select a Student</h3>
              <p className="text-gray-700">Choose a student from the list to view and manage their learning paths</p>
            </div>
          ) : (
            <>
              {/* Header with student name and add button */}
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{selectedStudent.fullName}</h2>
                    <p className="text-sm text-gray-700">{selectedStudent.grade} • {selectedStudent.school || 'No school info'}</p>
                  </div>
                  <button
                    onClick={() => setShowAssignModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Assign Path
                  </button>
                </div>
              </div>

              {/* Learning Paths List */}
              <div className="p-6 overflow-y-auto max-h-[calc(100vh-280px)]">
                {loadingPaths ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
                    <p className="text-gray-700">Loading learning paths...</p>
                  </div>
                ) : assignedPaths.length === 0 ? (
                  <div className="text-center py-12">
                    <svg
                      className="h-16 w-16 mx-auto mb-4 text-gray-300"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                      />
                    </svg>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">No Learning Paths Assigned</h3>
                    <p className="text-gray-700 mb-4">This student hasn't been assigned any learning paths yet</p>
                    <button
                      onClick={() => setShowAssignModal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium inline-flex items-center gap-2 transition-colors"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Assign First Path
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {assignedPaths.map((path) => (
                      <div key={path.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        {/* Path Header */}
                        <div className="p-4 bg-gray-50 border-b border-gray-200">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="text-lg font-semibold text-gray-900">{path.name}</h3>
                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-sm px-3 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                                  {path.grade}
                                </span>
                                <span className="text-sm px-3 py-1 rounded-full bg-purple-100 text-purple-700 font-medium">
                                  {path.subject}
                                </span>
                                <span className="text-sm text-gray-500">
                                  Progress: {path.progress}%
                                </span>
                              </div>
                              {path.description && (
                                <p className="text-sm text-gray-700 mt-2">{path.description}</p>
                              )}
                            </div>
                            <button
                              onClick={() => handleRemovePath(path.assignmentId)}
                              className="ml-4 text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors"
                              title="Remove learning path"
                            >
                              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          </div>

                          {/* View Topics Button */}
                          <button
                            onClick={() => toggleTopicsView(path.id!)}
                            className="mt-3 text-sm text-blue-600 hover:text-blue-700 font-medium flex items-center gap-1"
                          >
                            {expandedPathId === path.id ? (
                              <>
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                                </svg>
                                Hide Topics
                              </>
                            ) : (
                              <>
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                                View Topics ({path.topics.length})
                              </>
                            )}
                          </button>
                        </div>

                        {/* Topics List (Expandable) */}
                        {expandedPathId === path.id && (
                          <div className="p-4 bg-white">
                            {path.topics.length === 0 ? (
                              <p className="text-sm text-gray-600 italic">No topics in this path</p>
                            ) : (
                              <div className="space-y-2">
                                {path.topics
                                  .sort((a, b) => (a.LearningPathTopic?.order || 0) - (b.LearningPathTopic?.order || 0))
                                  .map((topic, index) => (
                                    <div
                                      key={topic.id}
                                      className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm">
                                        {index + 1}
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-start justify-between">
                                          <div>
                                            <h4 className="text-sm font-semibold text-gray-900">{topic.name}</h4>
                                            {topic.description && (
                                              <p className="text-xs text-gray-600 mt-1">{topic.description}</p>
                                            )}
                                            <div className="flex items-center gap-2 mt-2">
                                              {topic.domain && (
                                                <span className="text-xs px-2 py-1 rounded bg-indigo-100 text-indigo-700">
                                                  {Array.isArray(topic.domain) ? topic.domain[0] : topic.domain}
                                                </span>
                                              )}
                                              {topic.gradeRange && (
                                                <span className="text-xs text-gray-500">
                                                  Grades {topic.gradeRange.min}-{topic.gradeRange.max}
                                                </span>
                                              )}
                                              {topic.LearningPathTopic?.isOptional && (
                                                <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-700">
                                                  Optional
                                                </span>
                                              )}
                                            </div>
                                          </div>
                                          {topic.icon && (
                                            <div className="text-2xl">{topic.icon}</div>
                                          )}
                                        </div>
                                      </div>
                                    </div>
                                  ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Learning Path Assignment Modal */}
      {showAssignModal && selectedStudent && (
        <LearningPathAssignModal
          student={selectedStudent}
          assignedPathIds={assignedPaths.map((p) => p.id!)}
          onClose={() => setShowAssignModal(false)}
          onAssign={() => {
            setShowAssignModal(false);
            loadStudentPaths();
          }}
        />
      )}
    </div>
  );
};

/**
 * Modal for assigning learning paths to a student
 */
interface LearningPathAssignModalProps {
  student: Student;
  assignedPathIds: string[];
  onClose: () => void;
  onAssign: () => void;
}

const LearningPathAssignModal: React.FC<LearningPathAssignModalProps> = ({
  student,
  assignedPathIds,
  onClose,
  onAssign,
}) => {
  const [availablePaths, setAvailablePaths] = useState<LearningPath[]>([]);
  const [selectedPathId, setSelectedPathId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadAvailablePaths();
  }, []);

  const loadAvailablePaths = async () => {
    try {
      setLoading(true);
      const allPaths = await fetchLearningPaths();
      // Filter out already assigned paths
      const unassignedPaths = allPaths.filter(
        (path) => !assignedPathIds.includes(path.id!)
      );
      setAvailablePaths(unassignedPaths);
    } catch (error) {
      console.error('Failed to load available paths:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedPathId) {
      alert('Please select a learning path');
      return;
    }

    try {
      setAssigning(true);
      const { assignLearningPathToStudent } = await import('../../services/studentService');
      await assignLearningPathToStudent(student.id, selectedPathId);
      onAssign();
    } catch (error) {
      console.error('Failed to assign learning path:', error);
      alert('Failed to assign learning path. Please try again.');
    } finally {
      setAssigning(false);
    }
  };

  const filteredPaths = availablePaths.filter((path) =>
    path.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    path.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    path.grade.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-blue-500/10 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="p-6 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Assign Learning Path</h2>
            <p className="text-sm text-gray-700 mt-1">
              Assign a learning path to {student.fullName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search learning paths..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Learning Paths List */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-700">Loading learning paths...</p>
            </div>
          ) : filteredPaths.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="h-16 w-16 mx-auto mb-4 text-gray-300"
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
              <p className="text-gray-700">No available learning paths to assign</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPaths.map((path) => (
                <div
                  key={path.id}
                  onClick={() => setSelectedPathId(path.id!)}
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    selectedPathId === path.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex-shrink-0 w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center ${
                        selectedPathId === path.id
                          ? 'border-blue-600 bg-blue-600'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedPathId === path.id && (
                        <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 12 12">
                          <path d="M4.5 9L1.5 6l.7-.7L4.5 7.6 9.8 2.3l.7.7L4.5 9z" />
                        </svg>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900">{path.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 font-medium">
                          {path.grade}
                        </span>
                        <span className="text-xs px-2 py-1 rounded bg-purple-100 text-purple-700 font-medium">
                          {path.subject}
                        </span>
                        <span className="text-xs text-gray-500">
                          {path.topics.length} topics
                        </span>
                      </div>
                      {path.description && (
                        <p className="text-sm text-gray-600 mt-2">{path.description}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-6 border-t border-gray-200 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            disabled={!selectedPathId || assigning}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
          >
            {assigning ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Assigning...
              </>
            ) : (
              <>
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Assign Path
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Placement;
