import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { STUDENT_ROUTES } from '../../constants/routes';
import SubTopicCard from '../../components/SubTopicCard';
import {
  gradeCodeToLabel, gradeCodeToOrder, gradeOrderToCode, gradeOrderToLabel,
  type GradeCode,
} from '../../constants/grading';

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
}

interface SubTopic {
  name: string;
  description: string;
  realWorldContext: string;
  allowedResources: string[];
  complexity: string;
  keywords: string[];
}

interface SkillMatrix {
  id: string;
  topicId: string;
  grade: number;
  subTopics: SubTopic[];
  learningObjectives: string[];
  prerequisites: Array<{ grade: number; subTopic: string }>;
  difficultyRange: { min: number; max: number };
  estimatedHours: number;
  bloomLevels: string[];
  realWorldApplications: string[];
  commonMisconceptions: string[];
}

interface StudentProfile {
  grade: GradeCode;
  fullName: string;
}

const TopicDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [skillMatrices, setSkillMatrices] = useState<SkillMatrix[]>([]);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [selectedGrade, setSelectedGrade] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const api = (await import('../../services/api')).default;
        
        let studentProfile: StudentProfile | null = null;
        
        // Fetch student profile (optional)
        try {
          const profileResponse = await api.get('/api/student/profile');
          studentProfile = profileResponse.data.student;
          setProfile(studentProfile);
        } catch (err) {
          // Not logged in or no profile - that's okay
          console.log('No student profile available');
        }

        // Fetch topic details
        const topicResponse = await api.get(`/api/topics/${id}`);
        const topicData = topicResponse.data.topic;
        setTopic(topicData);

        // Fetch skill matrices for this topic
        const matricesResponse = await api.get(`/api/topics/${id}/skills`);
        const matrices: SkillMatrix[] = matricesResponse.data.skillMatrix || [];
        setSkillMatrices(matrices);

        // Set default grade (SkillMatrix grades are numeric orders; student grade is a GradeCode)
        if (matrices.length > 0) {
          if (studentProfile?.grade) {
            const studentOrder = gradeCodeToOrder(studentProfile.grade);
            const studentGrade = matrices.find((m: SkillMatrix) => m.grade === studentOrder);
            setSelectedGrade(studentGrade ? studentGrade.grade : matrices[0].grade);
          } else {
            // Use lowest grade order
            const lowestGrade = Math.min(...matrices.map((m: SkillMatrix) => m.grade));
            setSelectedGrade(lowestGrade);
          }
        }
      } catch (err: any) {
        console.error('Topic detail fetch error:', err);
        setError('Failed to load topic details');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const selectedMatrix = skillMatrices.find(m => m.grade === selectedGrade);
  const availableGrades = skillMatrices.map(m => m.grade).sort((a, b) => a - b);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-secondary">Loading topic details...</p>
        </div>
      </div>
    );
  }

  if (error || !topic) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-primary mb-2">Error</h2>
          <p className="text-secondary mb-6">{error || 'Topic not found'}</p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link 
            to={STUDENT_ROUTES.TOPICS}
            className="text-sm text-primary hover:text-primary-dark mb-3 inline-flex items-center"
          >
            ← Back to All Topics
          </Link>
          
          <div className="flex items-start gap-4">
            <div 
              className="flex-shrink-0 w-16 h-16 rounded-xl flex items-center justify-center text-3xl"
              style={{ backgroundColor: `${topic.color}20`, color: topic.color }}
            >
              {topic.icon || '🧠'}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-primary mb-2">{topic.name}</h1>
              <p className="text-secondary text-lg mb-3">{topic.description}</p>
              <div className="flex flex-wrap gap-2">
                {topic.domain.map(d => (
                  <span 
                    key={d}
                    className="text-sm px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-700 text-secondary font-medium"
                  >
                    {d}
                  </span>
                ))}
                <span className="text-sm px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium">
                  Grade {topic.gradeRange.min}-{topic.gradeRange.max}
                </span>
                <span className="text-sm px-3 py-1 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 font-medium">
                  Level {topic.difficultyRange.min}-{topic.difficultyRange.max}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Grade Selector */}
        {availableGrades.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 mb-6">
            <h3 className="text-lg font-semibold text-primary mb-4">
              Select Grade Level
              {profile?.grade && (
                <span className="text-sm font-normal text-secondary ml-2">
                  (Your level: {gradeCodeToLabel(profile.grade)})
                </span>
              )}
            </h3>
            <div className="flex flex-wrap gap-3">
              {availableGrades.map(grade => (
                <button
                  key={grade}
                  onClick={() => setSelectedGrade(grade)}
                  className={`btn ${
                    selectedGrade === grade
                      ? 'btn-active'
                      : 'btn-inactive'
                  }`}
                >
                  {gradeOrderToLabel(grade)}
                  {profile?.grade && gradeCodeToOrder(profile.grade) === grade && (
                    <span className="ml-2 text-xs">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Selected Grade Content */}
        {selectedMatrix ? (
          <div className="space-y-6">
            {/* Overview Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h2 className="text-2xl font-bold text-primary mb-4">
                {gradeOrderToLabel(selectedMatrix.grade)} Overview
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="text-sm text-secondary mb-1">Estimated Time</div>
                  <div className="text-2xl font-semibold text-primary">
                    {selectedMatrix.estimatedHours} hours
                  </div>
                </div>
                <div>
                  <div className="text-sm text-secondary mb-1">Sub-Topics</div>
                  <div className="text-2xl font-semibold text-primary">
                    {selectedMatrix.subTopics.length}
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-Topics */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-primary mb-6">Sub-Topics</h3>
              <div className="space-y-4">
                {selectedMatrix.subTopics.map((subTopic, index) => (
                  <SubTopicCard
                    key={index}
                    subTopic={subTopic}
                    index={index}
                    topicId={topic.id}
                    grade={selectedGrade!}
                  />
                ))}
              </div>
            </div>

            {/* Learning Objectives */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-primary mb-4">Learning Objectives</h3>
              <ul className="space-y-2">
                {selectedMatrix.learningObjectives.map((objective, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-primary mt-1">✓</span>
                    <span className="text-secondary">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Prerequisites */}
            {selectedMatrix.prerequisites.length > 0 && (
              <div className="bg-yellow-50 dark:bg-yellow-900/10 rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-bold text-yellow-800 dark:text-yellow-400 mb-4">
                  📚 Prerequisites
                </h3>
                <ul className="space-y-2">
                  {selectedMatrix.prerequisites.map((prereq, index) => (
                    <li key={index} className="flex items-start gap-3 text-yellow-900 dark:text-yellow-200">
                      <span className="mt-1">→</span>
                      <span>{gradeOrderToLabel(prereq.grade)}: {prereq.subTopic}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Real-World Applications */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-primary mb-4">Real-World Applications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedMatrix.realWorldApplications.map((app, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/10 rounded-lg">
                    <span className="text-green-600 dark:text-green-400 mt-0.5">💡</span>
                    <span className="text-secondary">{app}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Common Misconceptions */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-primary mb-4">Common Misconceptions to Avoid</h3>
              <ul className="space-y-2">
                {selectedMatrix.commonMisconceptions.map((misconception, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="text-red-500 mt-1">⚠️</span>
                    <span className="text-secondary">{misconception}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bloom's Taxonomy Levels */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-bold text-primary mb-4">Cognitive Levels (Bloom's Taxonomy)</h3>
              <div className="flex flex-wrap gap-2">
                {selectedMatrix.bloomLevels.map((level, index) => (
                  <span 
                    key={index}
                    className="px-4 py-2 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 font-medium"
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <Link
                to={`/student/questions/generate?topicId=${topic.id}&grade=${gradeOrderToCode(selectedGrade!) ?? selectedGrade}`}
                className="flex-1 btn-primary text-center py-4 text-lg"
              >
                Start Practicing - {gradeOrderToLabel(selectedGrade!)}
              </Link>
              <Link
                to={STUDENT_ROUTES.TOPICS}
                className="btn-secondary px-8 py-4"
              >
                Browse Other Topics
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-xl font-semibold text-primary mb-2">No skill matrices available</h3>
            <p className="text-secondary">This topic doesn't have detailed progression data yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopicDetail;
