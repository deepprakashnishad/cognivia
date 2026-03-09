/**
 * LearningPathBuilder Page
 * 
 * Admin interface for creating and editing learning paths
 * with topic selection and drag-and-drop reordering
 */

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import LearningPathItem from '../../components/admin/LearningPathItem';
import TopicSelectorComponent from '../../components/admin/TopicSelectorComponent';
import { fetchTopics, createLearningPath, fetchLearningPathById, updateLearningPath } from '../../services/learningPathService';
import type { Topic } from '../../types/learningPath.types';
import { LoadingSpinner } from '../../components/common';

const LearningPathBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  // Note: allowBasicEdit flag - if false, name/subject/grade cannot be edited
  // For now, we'll set this to false for existing paths (only description and topics can be edited)
  const allowBasicEdit = false; // Set to false to restrict name/subject/grade editing in edit mode

  // State
  const [topics, setTopics] = useState<Topic[]>([]);
  const [learningPathTopics, setLearningPathTopics] = useState<Topic[]>([]);
  const [activeDragTopic, setActiveDragTopic] = useState<Topic | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [isSelectorOpen, setIsSelectorOpen] = useState(false);

  // Form fields
  const [pathName, setPathName] = useState('');
  const [pathSubject, setPathSubject] = useState('');
  const [pathGrade, setPathGrade] = useState('');
  const [pathDescription, setPathDescription] = useState('');

  // Drag sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load topics on mount
  useEffect(() => {
    loadTopics();
  }, []);

  // Load learning path if in edit mode
  useEffect(() => {
    if (isEditMode && id) {
      loadLearningPath(id);
    }
  }, [isEditMode, id]);

  const loadTopics = async () => {
    setIsLoading(true);
    try {
      const data = await fetchTopics();
      setTopics(data);
    } catch (error) {
      console.error('Failed to load topics:', error);
      alert('Failed to load topics. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const loadLearningPath = async (pathId: string) => {
    setIsLoading(true);
    try {
      const data = await fetchLearningPathById(pathId);
      setPathName(data.name);
      setPathSubject(data.subject);
      setPathGrade(data.grade);
      setPathDescription(data.description || '');
      
      // Set topics if available
      if (data.topics && Array.isArray(data.topics)) {
        setLearningPathTopics(data.topics);
      }
    } catch (error) {
      console.error('Failed to load learning path:', error);
      alert('Failed to load learning path. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const draggedTopic = active.data.current?.topic as Topic;
    setActiveDragTopic(draggedTopic);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragTopic(null);

    if (!over || active.id === over.id) return;

    // Reorder items within the learning path
    setLearningPathTopics((items) => {
      const oldIndex = items.findIndex((item) => item.id === active.id);
      const newIndex = items.findIndex((item) => item.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        return arrayMove(items, oldIndex, newIndex);
      }
      return items;
    });
  };

  const handleAddTopics = (selectedTopics: Topic[]) => {
    // Filter out topics that are already in the path
    const existingIds = new Set(learningPathTopics.map(t => t.id));
    const newTopics = selectedTopics.filter(topic => !existingIds.has(topic.id));
    
    if (newTopics.length > 0) {
      setLearningPathTopics([...learningPathTopics, ...newTopics]);
    }
  };

  const handleRemoveTopic = (topicId: string) => {
    setLearningPathTopics(learningPathTopics.filter((t) => t.id !== topicId));
  };

  const handleSavePath = async () => {
    // Validation
    if (!pathName.trim()) {
      alert('Please enter a learning path name');
      return;
    }
    if (!pathSubject.trim()) {
      alert('Please enter a subject');
      return;
    }
    if (!pathGrade.trim()) {
      alert('Please enter a grade');
      return;
    }
    if (learningPathTopics.length === 0) {
      alert('Please add at least one topic to the learning path');
      return;
    }

    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const payload = {
        name: pathName,
        subject: pathSubject,
        grade: pathGrade,
        description: pathDescription,
        topicIds: learningPathTopics.map((topic) => topic.id),
      };

      if (isEditMode && id) {
        // Update existing path
        await updateLearningPath(id, payload);
      } else {
        // Create new path
        await createLearningPath(payload);
      }
      
      // Success
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        // Navigate back to list after successful save
        navigate('/admin/learning-path');
      }, 2000);
    } catch (error) {
      console.error('Failed to save learning path:', error);
      alert('Failed to save learning path. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const topicIds = learningPathTopics.map((t) => t.id);

  // Check if basic fields can be edited (name, subject, grade)
  const canEditBasicFields = !isEditMode || allowBasicEdit;

  if (isLoading && isEditMode) {
    return <LoadingSpinner size="lg" message="Loading learning path..." />;
  }

  return (
    <>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="min-h-screen bg-gray-50 p-6">
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
              <button
                onClick={() => navigate('/admin/learning-path')}
                className="text-blue-600 hover:text-blue-700 mb-2 flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Learning Paths
              </button>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {isEditMode ? 'Edit Learning Path' : 'Create Learning Path'}
              </h1>
              <p className="text-gray-600">
                {isEditMode ? 'Update learning path details and topics' : 'Create and manage learning paths by selecting topics'}
              </p>
              {isEditMode && !canEditBasicFields && (
                <div className="mt-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  <strong>Note:</strong> Name, Subject, and Grade are locked. You can edit Description and Topics only.
                </div>
              )}
            </div>

            {/* Main Content - Single Column */}
            <div className="bg-white rounded-xl shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Learning Path Details
              </h2>

              {/* Path Details Form */}
              <div className="space-y-3 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Learning Path Name *
                  </label>
                  <input
                    type="text"
                    placeholder="Learning Path Name"
                    value={pathName}
                    onChange={(e) => setPathName(e.target.value)}
                    disabled={!canEditBasicFields}
                    className={`w-full px-4 py-2 border-2 rounded-lg ${
                      canEditBasicFields
                        ? 'border-gray-300 focus:outline-none focus:border-blue-500'
                        : 'border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed'
                    }`}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Subject *
                    </label>
                    <input
                      type="text"
                      placeholder="Subject"
                      value={pathSubject}
                      onChange={(e) => setPathSubject(e.target.value)}
                      disabled={!canEditBasicFields}
                      className={`w-full px-4 py-2 border-2 rounded-lg ${
                        canEditBasicFields
                          ? 'border-gray-300 focus:outline-none focus:border-blue-500'
                          : 'border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">
                      Grade *
                    </label>
                    <input
                      type="text"
                      placeholder="Grade"
                      value={pathGrade}
                      onChange={(e) => setPathGrade(e.target.value)}
                      disabled={!canEditBasicFields}
                      className={`w-full px-4 py-2 border-2 rounded-lg ${
                        canEditBasicFields
                          ? 'border-gray-300 focus:outline-none focus:border-blue-500'
                          : 'border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed'
                      }`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Description (optional)
                  </label>
                  <textarea
                    placeholder="Description"
                    value={pathDescription}
                    onChange={(e) => setPathDescription(e.target.value)}
                    rows={2}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              </div>

              {/* Topics Section */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">
                    Topics
                    {learningPathTopics.length > 0 && (
                      <span className="ml-2 text-sm font-normal text-gray-600">
                        ({learningPathTopics.length})
                      </span>
                    )}
                  </h2>
                  <button
                    onClick={() => setIsSelectorOpen(true)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Topics
                  </button>
                </div>

                {/* Topics List */}
                <div className="border-2 border-gray-200 rounded-lg p-4 min-h-[200px]">
                  {learningPathTopics.length === 0 ? (
                    <div className="flex items-center justify-center h-40 text-gray-400 text-center">
                      <div>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-12 w-12 mx-auto mb-2"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M12 4v16m8-8H4"
                          />
                        </svg>
                        <p>No topics added yet</p>
                        <p className="text-sm mt-1">Click "Add Topics" to get started</p>
                      </div>
                    </div>
                  ) : (
                    <SortableContext
                      items={topicIds}
                      strategy={verticalListSortingStrategy}
                    >
                      <div className="space-y-2">
                        {learningPathTopics.map((topic, index) => (
                          <LearningPathItem
                            key={topic.id}
                            topic={topic}
                            index={index}
                            onRemove={handleRemoveTopic}
                          />
                        ))}
                      </div>
                    </SortableContext>
                  )}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex gap-3">
                <button
                  onClick={() => navigate('/admin/learning-path')}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePath}
                  disabled={isSaving || learningPathTopics.length === 0}
                  className={`
                    flex-1 py-3 px-6 rounded-lg font-semibold text-white transition-all
                    ${isSaving || learningPathTopics.length === 0
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 active:scale-95'
                    }
                  `}
                >
                  {isSaving ? 'Saving...' : isEditMode ? 'Update Learning Path' : 'Create Learning Path'}
                </button>
              </div>
              
              {saveSuccess && (
                <div className="mt-3 p-3 bg-green-100 text-green-700 rounded-lg text-center">
                  ✓ Learning path {isEditMode ? 'updated' : 'created'} successfully!
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drag Overlay */}
        <DragOverlay>
          {activeDragTopic ? (
            <div className="bg-white rounded-lg border-2 border-blue-500 p-4 shadow-xl opacity-90">
              <div className="flex items-center gap-2 mb-2">
                {activeDragTopic.icon && <span className="text-xl">{activeDragTopic.icon}</span>}
                <h3 className="font-semibold text-gray-900">{activeDragTopic.name}</h3>
              </div>
              {activeDragTopic.description && (
                <p className="text-xs text-gray-600 mt-1 line-clamp-2">{activeDragTopic.description}</p>
              )}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Topic Selector Modal */}
      <TopicSelectorComponent
        isOpen={isSelectorOpen}
        onClose={() => setIsSelectorOpen(false)}
        topics={topics}
        existingTopicIds={topicIds}
        onAddTopics={handleAddTopics}
      />
    </>
  );
};

export default LearningPathBuilder;
