/**
 * SubTopicManagement Component
 * 
 * Admin page for managing sub-topics with CRUD operations
 */

import React, { useState } from 'react';
import { SubTopicModal } from '../../components/admin/SubTopicModal';
import { SubTopicList } from '../../components/admin/SubTopicList';
import type { SubTopic, CreateSubTopicData, UpdateSubTopicData } from '../../types/subtopic.types';
import {
  createSubTopic,
  updateSubTopic,
} from '../../services/subTopicService';

export const SubTopicManagement: React.FC = () => {
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | 'view'>('create');
  const [modalSubTopic, setModalSubTopic] = useState<SubTopic | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreateSubTopic = () => {
    setModalMode('create');
    setModalSubTopic(null);
    setModalOpen(true);
  };

  const handleViewSubTopic = (subTopic: SubTopic) => {
    setModalMode('view');
    setModalSubTopic(subTopic);
    setModalOpen(true);
  };

  const handleEditSubTopic = (subTopic: SubTopic) => {
    setModalMode('edit');
    setModalSubTopic(subTopic);
    setModalOpen(true);
  };

  const handleDeleteSubTopic = async (subTopic: SubTopic) => {
    if (!window.confirm(`Are you sure you want to delete "${subTopic.name}"?\n\nThis is a soft delete - the sub-topic will be marked as inactive.`)) {
      return;
    }

    try {
      // Soft delete by updating isActive to false
      await updateSubTopic(subTopic.id, { isActive: false });
      setRefreshKey(prev => prev + 1); // Trigger refresh
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Failed to delete sub-topic';
      alert(errorMessage);
    }
  };

  const handleSaveSubTopic = async (data: CreateSubTopicData | UpdateSubTopicData) => {
    if (modalMode === 'create') {
      await createSubTopic(data as CreateSubTopicData);
    } else if (modalMode === 'edit' && modalSubTopic) {
      await updateSubTopic(modalSubTopic.id, data);
    }
    setRefreshKey(prev => prev + 1); // Trigger refresh
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sub-Topic Management</h1>
              <p className="text-gray-600 mt-2">
                Manage learning sub-topics that can be associated with topics across grades
              </p>
            </div>
            <button
              onClick={handleCreateSubTopic}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 shadow-lg"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Create Sub-Topic
            </button>
          </div>
        </div>

        {/* Sub-Topics List - Using Reusable Component */}
        <SubTopicList
          key={refreshKey}
          mode="management"
          onView={handleViewSubTopic}
          onEdit={handleEditSubTopic}
          onDelete={handleDeleteSubTopic}
        />
      </div>

      {/* Modal */}
      <SubTopicModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        mode={modalMode}
        subTopic={modalSubTopic}
        onSave={handleSaveSubTopic}
      />
    </div>
  );
};