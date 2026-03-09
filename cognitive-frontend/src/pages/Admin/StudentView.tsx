/**
 * Student View Page
 * 
 * Read-only view of student details
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchStudentById, type Student } from '../../services/studentService';

const StudentView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadStudent();
    }
  }, [id]);

  const loadStudent = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const data = await fetchStudentById(id);
      setStudent(data);
    } catch (error) {
      console.error('Failed to load student:', error);
      alert('Failed to load student details');
      navigate('/admin/student');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading student details...</p>
        </div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Student not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Student Details</h1>
          <p className="text-gray-600 mt-1">View student profile information</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/admin/student')}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Back to List
          </button>
          <button
            onClick={() => navigate(`/admin/student/edit/${id}`)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Student
          </button>
        </div>
      </div>

      {/* Student Profile Card */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {/* Profile Header */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-blue-600 text-2xl font-bold">
              {student.fullName.charAt(0).toUpperCase()}
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">{student.fullName}</h2>
              <p className="text-blue-100">{student.grade}</p>
            </div>
            <div className="ml-auto">
              <span
                className={`px-4 py-2 rounded-full text-sm font-semibold ${
                  student.status === 'active'
                    ? 'bg-green-400 text-green-900'
                    : student.status === 'inactive'
                    ? 'bg-gray-300 text-gray-800'
                    : student.status === 'graduated'
                    ? 'bg-blue-300 text-blue-900'
                    : 'bg-yellow-300 text-yellow-900'
                }`}
              >
                {student.status}
              </span>
            </div>
          </div>
        </div>

        {/* Profile Details */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Full Name</label>
                  <p className="text-gray-900 font-medium">{student.fullName}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Grade</label>
                  <p className="text-gray-900 font-medium">{student.grade}</p>
                </div>
                {student.dateOfBirth && (
                  <div>
                    <label className="text-sm text-gray-600">Date of Birth</label>
                    <p className="text-gray-900 font-medium">{new Date(student.dateOfBirth).toLocaleDateString()}</p>
                  </div>
                )}
                {student.gender && (
                  <div>
                    <label className="text-sm text-gray-600">Gender</label>
                    <p className="text-gray-900 font-medium capitalize">{student.gender}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Academic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
              <div className="space-y-3">
                {student.school && (
                  <div>
                    <label className="text-sm text-gray-600">School</label>
                    <p className="text-gray-900 font-medium">{student.school}</p>
                  </div>
                )}
                {student.board && (
                  <div>
                    <label className="text-sm text-gray-600">Board</label>
                    <p className="text-gray-900 font-medium">{student.board}</p>
                  </div>
                )}
                {student.academicYear && (
                  <div>
                    <label className="text-sm text-gray-600">Academic Year</label>
                    <p className="text-gray-900 font-medium">{student.academicYear}</p>
                  </div>
                )}
                {student.favoriteSubject && (
                  <div>
                    <label className="text-sm text-gray-600">Favorite Subject</label>
                    <p className="text-gray-900 font-medium">{student.favoriteSubject}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Guardian Contact */}
            {student.guardianContact && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Guardian Contact</h3>
                <div className="space-y-3">
                  {student.guardianContact.name && (
                    <div>
                      <label className="text-sm text-gray-600">Name</label>
                      <p className="text-gray-900 font-medium">{student.guardianContact.name}</p>
                    </div>
                  )}
                  {student.guardianContact.email && (
                    <div>
                      <label className="text-sm text-gray-600">Email</label>
                      <p className="text-gray-900 font-medium">{student.guardianContact.email}</p>
                    </div>
                  )}
                  {student.guardianContact.phone && (
                    <div>
                      <label className="text-sm text-gray-600">Phone</label>
                      <p className="text-gray-900 font-medium">{student.guardianContact.phone}</p>
                    </div>
                  )}
                  {student.guardianContact.relation && (
                    <div>
                      <label className="text-sm text-gray-600">Relation</label>
                      <p className="text-gray-900 font-medium capitalize">{student.guardianContact.relation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Emergency Contact */}
            {student.emergencyContact && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Emergency Contact</h3>
                <div className="space-y-3">
                  {student.emergencyContact.name && (
                    <div>
                      <label className="text-sm text-gray-600">Name</label>
                      <p className="text-gray-900 font-medium">{student.emergencyContact.name}</p>
                    </div>
                  )}
                  {student.emergencyContact.phone && (
                    <div>
                      <label className="text-sm text-gray-600">Phone</label>
                      <p className="text-gray-900 font-medium">{student.emergencyContact.phone}</p>
                    </div>
                  )}
                  {student.emergencyContact.relation && (
                    <div>
                      <label className="text-sm text-gray-600">Relation</label>
                      <p className="text-gray-900 font-medium capitalize">{student.emergencyContact.relation}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Learning Preferences */}
            {student.learningPreferences && student.learningPreferences.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Learning Preferences</h3>
                <div className="flex flex-wrap gap-2">
                  {student.learningPreferences.map((pref, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium"
                    >
                      {pref}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Interests */}
            {student.interests && student.interests.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {student.interests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Bio */}
          {student.bio && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Bio</h3>
              <p className="text-gray-700">{student.bio}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentView;
