import React, { useState, useRef, useEffect } from 'react';

export interface Tag {
  id: string;
  name: string;
  category: string;
  color?: string;
}

export interface TagAutocompleteProps {
  category: string; // Tag category (e.g., 'skill', 'interest', 'subject')
  value: Tag[]; // Currently selected tags
  onChange: (tags: Tag[]) => void; // Callback when tags change
  placeholder?: string;
  maxTags?: number; // Maximum number of tags allowed
  disabled?: boolean;
  className?: string;
}

const TagAutocomplete: React.FC<TagAutocompleteProps> = ({
  category,
  value = [],
  onChange,
  placeholder = 'Type to search or add new...',
  maxTags,
  disabled = false,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [recentTags, setRecentTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const RECENT_TAGS_KEY = 'recentlyUsedTags';
  const MAX_RECENT_TAGS = 20;

  const readRecentTags = (tagCategory: string) => {
    if (typeof window === 'undefined') {
      return [] as Tag[];
    }

    try {
      const stored = window.localStorage.getItem(RECENT_TAGS_KEY);
      if (!stored) {
        return [] as Tag[];
      }

      const parsed = JSON.parse(stored) as Record<string, Tag[]>;
      const categoryTags = parsed[tagCategory];
      return Array.isArray(categoryTags) ? categoryTags : [];
    } catch (error) {
      console.error('Failed to read recently used tags:', error);
      return [] as Tag[];
    }
  };

  const writeRecentTags = (tagCategory: string, tags: Tag[]) => {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const stored = window.localStorage.getItem(RECENT_TAGS_KEY);
      const parsed = stored ? (JSON.parse(stored) as Record<string, Tag[]>) : {};
      parsed[tagCategory] = tags;
      window.localStorage.setItem(RECENT_TAGS_KEY, JSON.stringify(parsed));
    } catch (error) {
      console.error('Failed to write recently used tags:', error);
    }
  };

  const updateRecentTags = (tag: Tag) => {
    const current = readRecentTags(category);
    const deduped = current.filter(
      (existing) => existing.id !== tag.id && existing.name.toLowerCase() !== tag.name.toLowerCase()
    );
    const next = [tag, ...deduped].slice(0, MAX_RECENT_TAGS);
    writeRecentTags(category, next);
    setRecentTags(next.filter((recent) => !value.some((selected) => selected.id === recent.id)));
  };

  useEffect(() => {
    const storedRecent = readRecentTags(category);
    const filteredRecent = storedRecent.filter(
      (tag) => !value.some((selected) => selected.id === tag.id)
    );
    setRecentTags(filteredRecent);
  }, [category, value]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Search tags when input length > 3
  useEffect(() => {
    const searchTags = async () => {
      if (inputValue.length < 3) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      try {
        const api = (await import('../services/api')).default;
        const response = await api.get('/api/tags/search', {
          params: {
            query: inputValue,
            category: category,
            limit: 10,
          },
        });

        // Filter out already selected tags
        const filteredSuggestions = response.data.tags.filter(
          (tag: Tag) => !value.some(selectedTag => selectedTag.id === tag.id)
        );

        setSuggestions(filteredSuggestions);
        // Always show dropdown if input length >= 3, even if no results (to show create option)
        setShowDropdown(true);
      } catch (err) {
        console.error('Error searching tags:', err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimeout = setTimeout(searchTags, 300);
    return () => clearTimeout(debounceTimeout);
  }, [inputValue, category, value]);

  // Add existing tag
  const addTag = (tag: Tag) => {
    if (maxTags && value.length >= maxTags) {
      return;
    }

    const updatedTags = [...value, tag];
    onChange(updatedTags);
    updateRecentTags(tag);
    setInputValue('');
    setSuggestions([]);
    setShowDropdown(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  };

  // Create and add new tag
  const createAndAddTag = async () => {
    if (!inputValue.trim() || disabled) return;

    if (maxTags && value.length >= maxTags) {
      return;
    }

    // Check if tag already selected
    const trimmedInput = inputValue.trim();
    if (value.some(tag => tag.name.toLowerCase() === trimmedInput.toLowerCase())) {
      setInputValue('');
      setShowDropdown(false);
      return;
    }

    setLoading(true);
    try {
      const api = (await import('../services/api')).default;
      const response = await api.post('/api/tags', {
        name: trimmedInput,
        category: category,
      });

      const newTag = response.data.tag;
      // Immediately add the new tag
      const updatedTags = [...value, newTag];
      onChange(updatedTags);
      updateRecentTags(newTag);
      setInputValue('');
      setSuggestions([]);
      setShowDropdown(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 0);
    } catch (err) {
      console.error('Error creating tag:', err);
      alert('Failed to create tag. Please try again.');
      setInputValue('');
      setShowDropdown(false);
    } finally {
      setLoading(false);
    }
  };

  // Remove tag
  const removeTag = async (tagId: string) => {
    onChange(value.filter(tag => tag.id !== tagId));
  };

  // Delete tag from database
  const deleteTag = async (tagId: string, event: React.MouseEvent) => {
    event.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this tag? This will remove it from the system.')) {
      return;
    }

    try {
      const api = (await import('../services/api')).default;
      await api.delete(`/api/tags/${tagId}`);
      
      // Remove from selected tags
      onChange(value.filter(tag => tag.id !== tagId));
      
      // Remove from suggestions
      setSuggestions(prev => prev.filter(tag => tag.id !== tagId));
    } catch (err) {
      console.error('Error deleting tag:', err);
      alert('Failed to delete tag. Please try again.');
    }
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (focusedIndex >= 0 && suggestions[focusedIndex]) {
        addTag(suggestions[focusedIndex]);
      } else if (inputValue.trim()) {
        createAndAddTag();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setFocusedIndex(-1);
    } else if (e.key === 'Backspace' && !inputValue && value.length > 0) {
      removeTag(value[value.length - 1].id);
    }
  };

  const isMaxReached = maxTags && value.length >= maxTags;

  return (
    <div className={`relative ${className}`}>
      {/* Selected Tags as Chips */}
      {value && value.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3 p-2 bg-surface rounded-lg border border-border">
          {value.map((tag) => (
            <div
              key={tag.id}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium shadow-sm hover:shadow-md transition-shadow group"
              style={{
                backgroundColor: tag.color || 'var(--color-primary)',
                color: '#ffffff'
              }}
            >
              <span style={{ color: '#ffffff' }}>{tag.name}</span>
              {!disabled && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag.id);
                    }}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full hover:bg-black hover:bg-opacity-20 transition-all font-bold text-lg leading-none"
                    style={{ color: '#ffffff' }}
                    aria-label="Remove tag"
                    title="Remove from selection"
                  >
                    ×
                  </button>
                  <button
                    type="button"
                    onClick={(e) => deleteTag(tag.id, e)}
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-600 hover:bg-red-700 transition-all opacity-0 group-hover:opacity-100 shadow"
                    aria-label="Delete tag permanently"
                    title="Delete tag permanently"
                  >
                    <svg className="w-3 h-3" fill="#ffffff" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (inputValue.length >= 3) {
              setShowDropdown(true);
            } else {
              const storedRecent = readRecentTags(category).filter(
                (tag) => !value.some((selected) => selected.id === tag.id)
              );
              setRecentTags(storedRecent);
              setShowDropdown(true);
            }
          }}
          disabled={disabled || Boolean(isMaxReached)}
          placeholder={
            isMaxReached
              ? `Maximum ${maxTags} tags reached`
              : placeholder
          }
          className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
        />

        {loading && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
          </div>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {showDropdown && !disabled && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto"
        >
          {loading ? (
            <div className="px-4 py-3 text-sm text-secondary text-center">
              Searching...
            </div>
          ) : inputValue.length >= 3 && suggestions.length > 0 ? (
            <>
              <div className="px-3 py-2 text-xs font-semibold text-secondary bg-gray-50 dark:bg-gray-700">
                Existing Tags
              </div>
              {suggestions.map((tag, index) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => addTag(tag)}
                  className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors ${
                    index === focusedIndex ? 'bg-gray-100 dark:bg-gray-700' : ''
                  }`}
                >
                  <span className="font-medium text-primary">{tag.name}</span>
                </button>
              ))}
              {inputValue.trim() && !suggestions.some(s => s.name.toLowerCase() === inputValue.toLowerCase()) && (
                <>
                  <div className="px-3 py-2 text-xs font-semibold text-secondary bg-gray-50 dark:bg-gray-700 border-t border-border">
                    Create New
                  </div>
                  <button
                    type="button"
                    onClick={createAndAddTag}
                    className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <span className="text-primary">Create "<span className="font-semibold">{inputValue}</span>"</span>
                  </button>
                </>
              )}
            </>
          ) : inputValue.length < 3 && recentTags.length > 0 ? (
            <>
              <div className="px-3 py-2 text-xs font-semibold text-secondary bg-gray-50 dark:bg-gray-700">
                Recent Tags
              </div>
              {recentTags.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => addTag(tag)}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <span className="font-medium text-primary">{tag.name}</span>
                </button>
              ))}
            </>
          ) : inputValue.length >= 3 ? (
            <button
              type="button"
              onClick={createAndAddTag}
              className="w-full px-4 py-3 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <span className="text-primary">
                Create new tag "<span className="font-semibold">{inputValue}</span>"
              </span>
            </button>
          ) : (
            <div className="px-4 py-3 text-sm text-secondary text-center">
              {recentTags.length > 0
                ? 'Select a recent tag or type to search'
                : 'Type at least 3 characters to search'}
            </div>
          )}
        </div>
      )}

      {/* Helper Text */}
      {!disabled && (
        <p className="mt-1 text-xs text-secondary">
          {inputValue.length < 3
            ? 'Type at least 3 characters to search or create a new tag'
            : suggestions.length > 0
            ? 'Select from existing or create new'
            : 'Press Enter to create new tag'}
        </p>
      )}
    </div>
  );
};

export default TagAutocomplete;
