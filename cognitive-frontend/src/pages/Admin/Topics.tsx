/**
 * Topics Component
 * 
 * Admin page for managing topics with skill matrix display
 */

import React, { useState, useEffect } from 'react';
import { TopicModal } from '../../components/admin/TopicModal';
import { SkillMatrixModal } from '../../components/admin/SkillMatrixModal';
import { SubTopicSelectorModal } from '../../components/admin/SubTopicSelectorModal';
import { SkillMatrixSubTopicList } from '../../components/admin/SkillMatrixSubTopicList';
import TagAutocomplete, { type Tag } from '../../components/TagAutocomplete';
import type { SubTopic } from '../../types/subtopic.types';
import {
  fetchTopics,
  createTopic,
  updateTopic,
  deleteTopic,
  fetchSkillMatrix,
  generateSkillMatrix,
  regenerateSkillMatrix,
  createSkillMatrix,
  updateSkillMatrix,
  deleteSkillMatrix,
  type Topic,
  type SkillMatrix,
  type CreateTopicData,
  type UpdateTopicData,
  type CreateSkillMatrixData,
  type UpdateSkillMatrixData,
} from '../../services/topicService';

export const Topics: React.FC = () => {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [skillMatrix, setSkillMatrix] = useState<SkillMatrix[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<Tag[]>([]);
  
  // Collapsible skill matrix state
  const [expandedSkills, setExpandedSkills] = useState<Set<string>>(new Set());
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [modalTopic, setModalTopic] = useState<Topic | null>(null);

  // Skill Matrix Modal state
  const [skillMatrixModalOpen, setSkillMatrixModalOpen] = useState(false);
  const [skillMatrixModalMode, setSkillMatrixModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [skillMatrixModalData, setSkillMatrixModalData] = useState<SkillMatrix | null>(null);

  // SubTopic Selector Modal state
  const [subTopicSelectorOpen, setSubTopicSelectorOpen] = useState(false);
  const [selectedSkillMatrixForSubTopics, setSelectedSkillMatrixForSubTopics] = useState<SkillMatrix | null>(null);

  useEffect(() => {
    loadTopics();
  }, []);

  const loadTopics = async () => {
    setLoading(true);
    try {
      const data = await fetchTopics({ isActive: true });
      setTopics(data);
      if (data.length > 0 && !selectedTopic) {
        handleTopicSelect(data[0]);
      }
    } catch (error) {
      console.error('Failed to load topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopicSelect = async (topic: Topic) => {
    setSelectedTopic(topic);
    setLoadingSkills(true);
    try {
      const skills = await fetchSkillMatrix(topic.id);
      setSkillMatrix(skills);
      // Expand all by default when loading new topic
      setExpandedSkills(new Set(skills.map(s => s.id)));
    } catch (error) {
      console.error('Failed to load skill matrix:', error);
      setSkillMatrix([]);
      setExpandedSkills(new Set());
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleCreateTopic = () => {
    setModalMode('create');
    setModalTopic(null);
    setModalOpen(true);
  };

  const handleViewTopic = (topic: Topic) => {
    setModalMode('view');
    setModalTopic(topic);
    setModalOpen(true);
  };

  const handleEditTopic = (topic: Topic) => {
    setModalMode('edit');
    setModalTopic(topic);
    setModalOpen(true);
  };

  const handleDeleteTopic = async (topic: Topic) => {
    try {
      // First, check if this topic has skill matrix entries
      const skills = await fetchSkillMatrix(topic.id);
      const activeSkills = skills.filter(s => s.isActive);
      
      if (activeSkills.length > 0) {
        alert(
          `Cannot delete "${topic.name}".\n\n` +
          `This topic has ${activeSkills.length} associated skill matrix ${activeSkills.length === 1 ? 'entry' : 'entries'}.\n\n` +
          `Topics with skill matrices cannot be deleted to maintain data integrity.\n\n` +
          `Instead, you can mark this topic as inactive by editing it.`
        );
        return;
      }

      if (!window.confirm(`Are you sure you want to delete "${topic.name}"?`)) {
        return;
      }

      await deleteTopic(topic.id);
      await loadTopics();
      if (selectedTopic?.id === topic.id) {
        setSelectedTopic(null);
        setSkillMatrix([]);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete topic';
      alert(errorMessage);
    }
  };

  const handleSaveTopic = async (data: CreateTopicData | UpdateTopicData) => {
    if (modalMode === 'create') {
      await createTopic(data as CreateTopicData);
    } else if (modalMode === 'edit' && modalTopic) {
      await updateTopic(modalTopic.id, data);
    }
    await loadTopics();
  };

  const handleGenerateSkillMatrix = async () => {
    if (!selectedTopic) return;

    if (!window.confirm(`Generate AI-based skill matrix for "${selectedTopic.name}"?\n\nThis will create skill matrix entries based on AI analysis.`)) {
      return;
    }

    setLoadingSkills(true);
    try {
      // Call curriculum generation API with topic slug
      await generateSkillMatrix(selectedTopic.slug, [], false);
      // Reload skill matrix after generation
      const skills = await fetchSkillMatrix(selectedTopic.id);
      setSkillMatrix(skills);
      setExpandedSkills(new Set(skills.map(s => s.id)));
      alert('Skill matrix generated successfully!');
    } catch (error: any) {
      console.error('Failed to generate skill matrix:', error);
      const errorMessage = error.response?.data?.message || 'Failed to generate skill matrix';
      alert(errorMessage);
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleModalClose = () => {
    setModalOpen(false);
    setModalTopic(null);
  };

  const handleCreateSkillMatrix = () => {
    if (!selectedTopic) return;
    setSkillMatrixModalMode('create');
    setSkillMatrixModalData(null);
    setSkillMatrixModalOpen(true);
  };

  const handleEditSkillMatrix = (skillMatrix: SkillMatrix) => {
    setSkillMatrixModalMode('edit');
    setSkillMatrixModalData(skillMatrix);
    setSkillMatrixModalOpen(true);
  };

  const handleViewSkillMatrix = (skillMatrix: SkillMatrix) => {
    setSkillMatrixModalMode('view');
    setSkillMatrixModalData(skillMatrix);
    setSkillMatrixModalOpen(true);
  };

  const handleDeleteSkillMatrix = async (skillMatrix: SkillMatrix) => {
    if (!selectedTopic) return;

    if (!window.confirm(`Are you sure you want to delete the skill matrix entry for ${skillMatrix.grade}?`)) {
      return;
    }

    try {
      await deleteSkillMatrix(selectedTopic.id, skillMatrix.grade);
      // Reload skill matrix
      const skills = await fetchSkillMatrix(selectedTopic.id);
      setSkillMatrix(skills);
      setExpandedSkills(new Set(skills.map(s => s.id)));
      alert('Skill matrix deleted successfully!');
    } catch (error: any) {
      console.error('Failed to delete skill matrix:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete skill matrix';
      alert(errorMessage);
    }
  };

  const handleGenerateCurriculum = async (skillMatrix: SkillMatrix) => {
    if (!selectedTopic) return;

    if (!window.confirm(`Generate curriculum for ${skillMatrix.grade} using AI? This will create sub-topics automatically.`)) {
      return;
    }

    try {
      setLoadingSkills(true);
      await regenerateSkillMatrix(skillMatrix.id);
      
      // Reload skill matrix to show newly generated sub-topics
      const skills = await fetchSkillMatrix(selectedTopic.id);
      setSkillMatrix(skills);
      setExpandedSkills(new Set(skills.map(s => s.id)));
      
      alert('Curriculum generated successfully!');
    } catch (error: any) {
      console.error('Failed to generate curriculum:', error);
      const errorMessage = error.response?.data?.message || 'Failed to generate curriculum';
      alert(errorMessage);
    } finally {
      setLoadingSkills(false);
    }
  };

  const handleSaveSkillMatrix = async (data: CreateSkillMatrixData | UpdateSkillMatrixData) => {
    if (!selectedTopic) return;

    try {
      if (skillMatrixModalMode === 'create') {
        await createSkillMatrix(selectedTopic.id, data as CreateSkillMatrixData);
      } else if (skillMatrixModalMode === 'edit' && skillMatrixModalData) {
        await updateSkillMatrix(selectedTopic.id, skillMatrixModalData.grade, data);
      }

      // Reload skill matrix
      const skills = await fetchSkillMatrix(selectedTopic.id);
      setSkillMatrix(skills);
      setExpandedSkills(new Set(skills.map(s => s.id)));
    } catch (error: any) {
      console.error('Failed to save skill matrix:', error);
      throw error; // Re-throw to let modal handle the error
    }
  };

  const handleSkillMatrixModalClose = () => {
    setSkillMatrixModalOpen(false);
    setSkillMatrixModalData(null);
  };

  const handleOpenSubTopicSelector = (skill: SkillMatrix) => {
    setSelectedSkillMatrixForSubTopics(skill);
    setSubTopicSelectorOpen(true);
  };

  const handleSubTopicSelection = async (selectedSubTopics: SubTopic[]) => {
    if (!selectedTopic || !selectedSkillMatrixForSubTopics) return;

    try {
      // Update the skill matrix with selected sub-topics
      const subTopicSlugs = selectedSubTopics.map(st => st.slug);
      await updateSkillMatrix(selectedTopic.id, selectedSkillMatrixForSubTopics.grade, {
        subTopics: subTopicSlugs,
      });

      // Reload skill matrix to show updated sub-topics
      const skills = await fetchSkillMatrix(selectedTopic.id);
      setSkillMatrix(skills);
      setExpandedSkills(new Set(skills.map(s => s.id)));
      
      alert('Sub-topics updated successfully!');
    } catch (error: any) {
      console.error('Failed to update sub-topics:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update sub-topics';
      alert(errorMessage);
    }
  };

  const toggleSkillExpanded = (skillId: string) => {
    setExpandedSkills((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(skillId)) {
        newSet.delete(skillId);
      } else {
        newSet.add(skillId);
      }
      return newSet;
    });
  };

  const expandAllSkills = () => {
    setExpandedSkills(new Set(skillMatrix.map(s => s.id)));
  };

  const collapseAllSkills = () => {
    setExpandedSkills(new Set());
  };

  const filteredTopics = topics.filter((topic) => {
    const matchesSearch = topic.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         topic.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDomain = domainFilter.length === 0 || 
      (Array.isArray(topic.domain) && domainFilter.some(filter => topic.domain.includes(filter.name)));
    return matchesSearch && matchesDomain;
  });

  const getDomainBadgeColor = (domain: string) => {
    switch (domain) {
      case 'Math': return 'bg-purple-100 text-purple-800';
      case 'CS': return 'bg-blue-100 text-blue-800';
      case 'General': return 'bg-green-100 text-green-800';
      case 'Mixed': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Topics Management</h1>
            <p className="text-sm text-gray-700 mt-1">
              Manage topics and view their skill progression across grades
            </p>
          </div>
          <button
            onClick={handleCreateTopic}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create Topic
          </button>
        </div>
      </div>

      {/* Main Content - Two Panes */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Pane - Topics List */}
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          {/* Search and Filters */}
          <div className="p-4 border-b border-gray-200 space-y-3">
            <input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <TagAutocomplete
              category="domain"
              value={domainFilter}
              onChange={setDomainFilter}
              placeholder="Filter by domain..."
              className="w-full"
            />
          </div>

          {/* Topics List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-12 w-12 mb-2"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p>No topics found</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedTopic?.id === topic.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                    }`}
                    onClick={() => handleTopicSelect(topic)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-gray-900">{topic.name}</h3>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleViewTopic(topic);
                          }}
                          className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                          title="View topic details"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                            />
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEditTopic(topic);
                          }}
                          className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                          title="Edit topic"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTopic(topic);
                          }}
                          className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                          title="Delete topic"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 mb-2 line-clamp-2">{topic.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {Array.isArray(topic.domain) && topic.domain.map((d) => (
                        <span
                          key={d}
                          className={`text-xs px-2 py-1 rounded-full ${getDomainBadgeColor(d)}`}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Pane - Skill Matrix */}
        <div className="flex-1 bg-white overflow-y-auto">
          {!selectedTopic ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-16 w-16 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <p className="text-lg">Select a topic to view its skill matrix</p>
            </div>
          ) : loadingSkills ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="p-6">
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-bold text-gray-900">{selectedTopic.name}</h2>
                  {skillMatrix.length === 0 && (
                    <button
                      onClick={handleGenerateSkillMatrix}
                      className="px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all flex items-center gap-2 shadow-md hover:shadow-lg"
                      title="Generate Curriculum using AI"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M13 10V3L4 14h7v7l9-11h-7z"
                        />
                      </svg>
                      Generate Curriculum
                    </button>
                  )}
                </div>
                <p className="text-gray-600">{selectedTopic.description}</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  {Array.isArray(selectedTopic.domain) && selectedTopic.domain.map((d) => (
                    <span
                      key={d}
                      className={`text-sm px-3 py-1 rounded-full ${getDomainBadgeColor(d)}`}
                    >
                      {d}
                    </span>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">
                    Skill Matrix ({skillMatrix.length} grade{skillMatrix.length !== 1 ? 's' : ''})
                  </h3>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCreateSkillMatrix}
                      className="p-2 text-green-600 hover:bg-green-50 border border-green-200 rounded transition-colors"
                      title="Create Skill Matrix Entry"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={handleGenerateSkillMatrix}
                      className="p-2 text-purple-600 hover:bg-purple-50 border border-purple-200 rounded transition-colors"
                      title="Generate AI-based Skill Matrix"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                        />
                      </svg>
                    </button>
                    {skillMatrix.length > 0 && (
                      <>
                        <button
                          onClick={expandAllSkills}
                          className="text-sm px-3 py-1 text-blue-600 hover:bg-blue-50 border border-blue-200 rounded transition-colors"
                          title="Expand all skill entries"
                        >
                          Expand All
                        </button>
                        <button
                          onClick={collapseAllSkills}
                          className="text-sm px-3 py-1 text-gray-600 hover:bg-gray-50 border border-gray-300 rounded transition-colors"
                          title="Collapse all skill entries"
                        >
                          Collapse All
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {skillMatrix.length === 0 ? (
                  <div className="text-center py-12 text-gray-700">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-12 w-12 mx-auto mb-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                    <p>No skill matrix entries found for this topic</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {skillMatrix.map((skill) => {
                      const isExpanded = expandedSkills.has(skill.id);
                      return (
                        <div
                          key={skill.id}
                          className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors"
                        >
                          <div
                            className="flex items-center justify-between p-5 bg-white hover:bg-gray-50"
                          >
                            <div 
                              className="flex items-center gap-3 flex-1 cursor-pointer"
                              onClick={() => toggleSkillExpanded(skill.id)}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className={`h-5 w-5 text-gray-500 transition-transform ${
                                  isExpanded ? 'rotate-90' : ''
                                }`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 5l7 7-7 7"
                                />
                              </svg>
                              <span className="text-lg font-bold text-blue-600">{skill.grade}</span>
                              <span className="text-sm text-gray-700">•</span>
                              <span className="text-sm font-medium text-gray-800">{skill.stage}</span>
                              {skill.board && (
                                <>
                                  <span className="text-sm text-gray-700">•</span>
                                  <span className="text-sm text-gray-700">{skill.board}</span>
                                </>
                              )}
                              {skill.subTopics && skill.subTopics.length > 0 && (
                                <span className="text-xs text-gray-600 ml-2">
                                  ({skill.subTopics.length} sub-topic{skill.subTopics.length !== 1 ? 's' : ''})
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {(!skill.subTopics || skill.subTopics.length === 0) && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleGenerateCurriculum(skill);
                                  }}
                                  className="px-3 py-1.5 text-sm bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors flex items-center gap-1.5"
                                  title="Generate curriculum using AI"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M13 10V3L4 14h7v7l9-11h-7z"
                                    />
                                  </svg>
                                  Generate Curriculum
                                </button>
                              )}
                              <span
                                className={`text-xs px-2 py-1 rounded-full ${
                                  skill.isActive
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {skill.isActive ? 'Active' : 'Inactive'}
                              </span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenSubTopicSelector(skill);
                                }}
                                className="p-1 text-purple-600 hover:bg-purple-100 rounded transition-colors"
                                title="Select sub-topics"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 7l2 2 4-4"
                                  />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewSkillMatrix(skill);
                                }}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                                title="View details"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                  />
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                  />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditSkillMatrix(skill);
                                }}
                                className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                                title="Edit skill matrix"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteSkillMatrix(skill);
                                }}
                                className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                                title="Delete skill matrix"
                              >
                                <svg
                                  xmlns="http://www.w3.org/2000/svg"
                                  className="h-4 w-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {isExpanded && selectedTopic && (
                            <SkillMatrixSubTopicList
                              skillMatrixId={skill.id}
                              topicId={selectedTopic.id}
                              grade={skill.grade}
                              subTopics={skill.subTopics || []}
                              onUpdate={() => handleTopicSelect(selectedTopic)}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Topic Modal */}
      <TopicModal
        isOpen={modalOpen}
        onClose={handleModalClose}
        mode={modalMode}
        topic={modalTopic}
        onSave={handleSaveTopic}
      />

      {/* Skill Matrix Modal */}
      {selectedTopic && (
        <SkillMatrixModal
          isOpen={skillMatrixModalOpen}
          onClose={handleSkillMatrixModalClose}
          mode={skillMatrixModalMode}
          skillMatrix={skillMatrixModalData}
          topicId={selectedTopic.id}
          topicName={selectedTopic.name}
          topicSlug={selectedTopic.slug}
          onSave={handleSaveSkillMatrix}
        />
      )}

      {/* SubTopic Selector Modal */}
      {selectedSkillMatrixForSubTopics && (
        <SubTopicSelectorModal
          isOpen={subTopicSelectorOpen}
          onClose={() => setSubTopicSelectorOpen(false)}
          onConfirm={handleSubTopicSelection}
          initialSelection={selectedSkillMatrixForSubTopics.subTopics || []}
          title={`Select Sub-Topics for ${selectedSkillMatrixForSubTopics.grade}`}
          confirmButtonText="Update Sub-Topics"
          multiSelect={true}
        />
      )}
    </div>
  );
};
