/**
 * SubTopicList Component
 * 
 * Reusable sub-topic list with search, filter, and display functionality
 * Supports both management mode (edit/delete) and selection mode (checkboxes)
 */

import React, { useState, useEffect } from 'react';
import type { SubTopic } from '../../types/subtopic.types';
import { fetchSubTopics } from '../../services/subTopicService';

interface SubTopicListProps {
  mode: 'management' | 'selection';
  selectedSubTopics?: SubTopic[];
  onSelectionChange?: (subTopics: SubTopic[]) => void;
  onView?: (subTopic: SubTopic) => void;
  onEdit?: (subTopic: SubTopic) => void;
  onDelete?: (subTopic: SubTopic) => void;
}

export const SubTopicList: React.FC<SubTopicListProps> = ({
  mode,
  selectedSubTopics = [],
  onSelectionChange,
  onView,
  onEdit,
  onDelete,
}) => {
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [filteredSubTopics, setFilteredSubTopics] = useState<SubTopic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [complexityFilter, setComplexityFilter] = useState<string>('all');
  const [showInactive, setShowInactive] = useState(false);
  
  // Sorting
  const [sortBy, setSortBy] = useState<'name' | 'complexity'>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Selection tracking
  const [internalSelection, setInternalSelection] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadSubTopics();
  }, []);

  useEffect(() => {
    // Initialize selection from props
    if (selectedSubTopics.length > 0) {
      setInternalSelection(new Set(selectedSubTopics.map(st => st.id)));
    }
  }, [selectedSubTopics]);

  useEffect(() => {
    filterSubTopics();
  }, [subTopics, searchQuery, complexityFilter, showInactive, sortBy, sortDirection]);

  const loadSubTopics = async () => {
    setLoading(true);
    try {
      const data = await fetchSubTopics();
      setSubTopics(data);
    } catch (error) {
      console.error('Failed to load sub-topics:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterSubTopics = () => {
    let filtered = [...subTopics];

    // Filter by active status
    if (!showInactive) {
      filtered = filtered.filter(st => st.isActive);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        st =>
          st.name.toLowerCase().includes(query) ||
          st.description.toLowerCase().includes(query) ||
          st.keywords.some(k => k.toLowerCase().includes(query))
      );
    }

    // Filter by complexity
    if (complexityFilter !== 'all') {
      filtered = filtered.filter(st => st.complexity === complexityFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      let aVal, bVal;
      
      switch (sortBy) {
        case 'name':
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
        case 'complexity':
        default:
          const complexityOrder = { basic: 1, intermediate: 2, advanced: 3, expert: 4 };
          aVal = complexityOrder[a.complexity];
          bVal = complexityOrder[b.complexity];
      }

      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredSubTopics(filtered);
  };

  const handleSort = (field: 'name' | 'complexity') => {
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortDirection('asc');
    }
  };

  const getComplexityBadge = (complexity: string) => {
    const styles = {
      basic: 'bg-green-100 text-green-700',
      intermediate: 'bg-yellow-100 text-yellow-700',
      advanced: 'bg-orange-100 text-orange-700',
      expert: 'bg-red-100 text-red-700',
    };
    return styles[complexity as keyof typeof styles] || 'bg-gray-100 text-gray-700';
  };

  const handleToggleSelection = (subTopic: SubTopic) => {
    const newSelection = new Set(internalSelection);
    if (newSelection.has(subTopic.id)) {
      newSelection.delete(subTopic.id);
    } else {
      newSelection.add(subTopic.id);
    }
    setInternalSelection(newSelection);

    // Notify parent of selection change
    if (onSelectionChange) {
      const selected = subTopics.filter(st => newSelection.has(st.id));
      onSelectionChange(selected);
    }
  };

  const handleSelectAll = () => {
    const allIds = new Set(filteredSubTopics.map(st => st.id));
    setInternalSelection(allIds);
    if (onSelectionChange) {
      onSelectionChange(filteredSubTopics);
    }
  };

  const handleDeselectAll = () => {
    setInternalSelection(new Set());
    if (onSelectionChange) {
      onSelectionChange([]);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-12 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
        <p className="text-gray-600 mt-4">Loading sub-topics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search
            </label>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Search by name, description, or keywords..."
            />
          </div>

          {/* Complexity Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Complexity
            </label>
            <select
              value={complexityFilter}
              onChange={(e) => setComplexityFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Levels</option>
              <option value="basic">Basic</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="ml-2 text-sm text-gray-700">Show inactive sub-topics</span>
          </label>

          {mode === 'selection' && (
            <div className="flex gap-2">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
              >
                Select All
              </button>
              <button
                onClick={handleDeselectAll}
                className="px-3 py-1 text-sm text-gray-600 hover:bg-gray-50 rounded transition-colors"
              >
                Deselect All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Stats */}
      {mode === 'management' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600">Total Sub-Topics</div>
            <div className="text-2xl font-bold text-gray-900">{subTopics.length}</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600">Active</div>
            <div className="text-2xl font-bold text-green-600">
              {subTopics.filter(st => st.isActive).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600">Inactive</div>
            <div className="text-2xl font-bold text-red-600">
              {subTopics.filter(st => !st.isActive).length}
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4">
            <div className="text-sm text-gray-600">Filtered Results</div>
            <div className="text-2xl font-bold text-blue-600">{filteredSubTopics.length}</div>
          </div>
        </div>
      )}

      {mode === 'selection' && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-sm text-blue-900">
            <span className="font-semibold">{internalSelection.size}</span> sub-topic(s) selected
          </div>
        </div>
      )}

      {/* Sub-Topics List */}
      {filteredSubTopics.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No sub-topics found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {searchQuery || complexityFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'No sub-topics available'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          {/* Table Header */}
          <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
            <div className={`grid ${mode === 'selection' ? 'grid-cols-10' : 'grid-cols-11'} gap-4 text-xs font-semibold text-gray-700 uppercase tracking-wider`}>
              {mode === 'selection' && (
                <div className="col-span-1 flex items-center">
                  <input
                    type="checkbox"
                    checked={filteredSubTopics.length > 0 && internalSelection.size === filteredSubTopics.length}
                    onChange={(e) => e.target.checked ? handleSelectAll() : handleDeselectAll()}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                </div>
              )}
              <div className="col-span-4 cursor-pointer hover:text-blue-600" onClick={() => handleSort('name')}>
                Name {sortBy === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
              </div>
              <div className="col-span-2 cursor-pointer hover:text-blue-600" onClick={() => handleSort('complexity')}>
                Complexity {sortBy === 'complexity' && (sortDirection === 'asc' ? '↑' : '↓')}
              </div>
              <div className="col-span-1">Hours</div>
              <div className="col-span-1">Status</div>
              {mode === 'management' && <div className="col-span-3 text-right">Actions</div>}
            </div>
          </div>

          {/* Table Body */}
          <div className="divide-y divide-gray-200">
            {filteredSubTopics.map((subTopic) => (
              <div
                key={subTopic.id}
                className={`px-6 py-4 hover:bg-gray-50 transition-colors ${
                  mode === 'selection' && internalSelection.has(subTopic.id) ? 'bg-blue-50' : ''
                }`}
              >
                <div className={`grid ${mode === 'selection' ? 'grid-cols-11' : 'grid-cols-12'} gap-4 items-center`}>
                  {/* Selection Checkbox */}
                  {mode === 'selection' && (
                    <div className="col-span-1 flex items-center">
                      <input
                        type="checkbox"
                        checked={internalSelection.has(subTopic.id)}
                        onChange={() => handleToggleSelection(subTopic)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                    </div>
                  )}

                  {/* Name & Description */}
                  <div className="col-span-4">
                    <div className="font-medium text-gray-900">{subTopic.name}</div>
                    <div className="text-sm text-gray-500 line-clamp-1">
                      {subTopic.description}
                    </div>
                    {subTopic.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {subTopic.keywords.slice(0, 3).map((keyword, idx) => (
                          <span
                            key={idx}
                            className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded"
                          >
                            {keyword}
                          </span>
                        ))}
                        {subTopic.keywords.length > 3 && (
                          <span className="text-xs text-gray-500">
                            +{subTopic.keywords.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Complexity */}
                  <div className="col-span-2">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getComplexityBadge(
                        subTopic.complexity
                      )}`}
                    >
                      {subTopic.complexity}
                    </span>
                  </div>

                  {/* Estimated Hours */}
                  <div className="col-span-1">
                    <span className="text-sm text-gray-600">{subTopic.estimatedHours}h</span>
                  </div>

                  {/* Status */}
                  <div className="col-span-1">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                        subTopic.isActive
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {subTopic.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {/* Actions (Management Mode) */}
                  {mode === 'management' && (
                    <div className="col-span-3 flex justify-end gap-2">
                      <button
                        onClick={() => onView?.(subTopic)}
                        className="px-3 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="View Details"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onEdit?.(subTopic)}
                        className="px-3 py-1 text-sm text-green-600 hover:bg-green-50 rounded transition-colors"
                        title="Edit"
                      >
                        Edit
                      </button>
                      {subTopic.isActive && (
                        <button
                          onClick={() => onDelete?.(subTopic)}
                          className="px-3 py-1 text-sm text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete (Soft)"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
