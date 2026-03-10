import React, { useState, useRef, useEffect } from 'react';
import type { Topic } from '../types/learningPath.types';

export interface TopicAutocompleteProps {
  value: Topic | null; // Currently selected topic
  onChange: (topic: Topic | null) => void; // Callback when topic changes
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const TopicAutocomplete: React.FC<TopicAutocompleteProps> = ({
  value,
  onChange,
  placeholder = 'Type to search topics...',
  disabled = false,
  className = '',
}) => {
  const [inputValue, setInputValue] = useState('');
  const [suggestions, setSuggestions] = useState<Topic[]>([]);
  const [cachedTopics, setCachedTopics] = useState<Topic[]>([]); // Store fetched topics locally
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const [initialLoadDone, setInitialLoadDone] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Update input value when selected topic changes
  useEffect(() => {
    if (value) {
      setInputValue(value.name);
      setShowDropdown(false);
    } else {
      setInputValue('');
    }
  }, [value]);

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

  // Search topics with debounce
  useEffect(() => {
    const searchTopics = async () => {
      if (inputValue.length < 2) {
        // Show cached topics if available
        if (cachedTopics.length > 0) {
          setSuggestions(cachedTopics.slice(0, 50));
        } else {
          setSuggestions([]);
        }
        return;
      }

      setLoading(true);
      try {
        const { fetchTopics } = await import('../services/topicService');
        const data = await fetchTopics({ 
          isActive: true, 
          search: inputValue,
          limit: 50 
        });
        
        // Update cache and suggestions (limit to 50)
        const limitedData = data.slice(0, 50);
        setCachedTopics(limitedData);
        setSuggestions(limitedData);
        setShowDropdown(true);
      } catch (err) {
        console.error('Error searching topics:', err);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimeout = setTimeout(searchTopics, 300);
    return () => clearTimeout(debounceTimeout);
  }, [inputValue, cachedTopics]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    
    // If user clears the input, clear selection
    if (newValue === '') {
      onChange(null);
    }
  };

  const handleSelectTopic = (topic: Topic) => {
    onChange(topic);
    setInputValue(topic.name);
    setShowDropdown(false);
    setFocusedIndex(-1);
  };

  const handleClear = () => {
    onChange(null);
    setInputValue('');
    setSuggestions([]);
    setShowDropdown(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!showDropdown) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setFocusedIndex((prev) => 
          prev < suggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setFocusedIndex((prev) => (prev > 0 ? prev - 1 : 0));
        break;
      case 'Enter':
        e.preventDefault();
        if (focusedIndex >= 0 && suggestions[focusedIndex]) {
          handleSelectTopic(suggestions[focusedIndex]);
        }
        break;
      case 'Escape':
        setShowDropdown(false);
        setFocusedIndex(-1);
        break;
    }
  };

  const handleFocus = async () => {
    // If we have cached topics, show them immediately
    if (cachedTopics.length > 0) {
      setSuggestions(cachedTopics.slice(0, 50));
      setShowDropdown(true);
      return;
    }

    // If cache is empty and we haven't loaded initial topics yet, load them
    if (!initialLoadDone) {
      setLoading(true);
      setInitialLoadDone(true);
      try {
        const { fetchTopics } = await import('../services/topicService');
        const data = await fetchTopics({ 
          isActive: true, 
          limit: 50 
        });
        
        const limitedData = data.slice(0, 50);
        setCachedTopics(limitedData);
        setSuggestions(limitedData);
        setShowDropdown(true);
      } catch (err) {
        console.error('Error loading initial topics:', err);
      } finally {
        setLoading(false);
      }
    }
  };

  const getDomainColor = (domain: string | string[]) => {
    const domainName = Array.isArray(domain) ? domain[0] : domain;
    const colors: Record<string, string> = {
      'Mathematics': 'bg-blue-100 text-blue-700',
      'Computer Science': 'bg-purple-100 text-purple-700',
      'Science': 'bg-green-100 text-green-700',
      'Language': 'bg-pink-100 text-pink-700',
      'Arts': 'bg-yellow-100 text-yellow-700',
    };
    return colors[domainName] || 'bg-gray-100 text-gray-700';
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={handleFocus}
          disabled={disabled}
          placeholder={placeholder}
          className="w-full px-4 py-2 pr-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-50 disabled:cursor-not-allowed text-primary bg-white dark:bg-gray-800"
          autoComplete="off"
        />
        
        {/* Loading/Clear/Search Icon */}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {loading && (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
          )}
          {value && !loading && (
            <button
              onClick={handleClear}
              className="text-secondary hover:text-primary transition-colors"
              type="button"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          {!value && !loading && (
            <svg className="w-4 h-4 text-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          )}
        </div>
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 border border-border rounded-lg shadow-lg max-h-80 overflow-y-auto"
        >
          {suggestions.length === 0 && !loading ? (
            <div className="px-4 py-8 text-center text-secondary text-sm">
              {inputValue.length === 0
                ? 'Start typing to search topics...'
                : inputValue.length < 2 
                  ? 'Type at least 2 characters to search...'
                  : 'No topics found'
              }
            </div>
          ) : (
            <div className="py-2">
              {suggestions.map((topic, index) => (
                <div
                  key={topic.id}
                  onClick={() => handleSelectTopic(topic)}
                  onMouseEnter={() => setFocusedIndex(index)}
                  className={`px-4 py-3 cursor-pointer transition-colors ${
                    index === focusedIndex
                      ? 'bg-blue-50 dark:bg-blue-900/20'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-primary truncate">
                        {topic.name}
                      </div>
                      {topic.description && (
                        <div className="text-xs text-secondary mt-1 line-clamp-2">
                          {topic.description}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {Array.isArray(topic.domain) && topic.domain.length > 0 && (
                          topic.domain.slice(0, 2).map((d, i) => (
                            <span
                              key={i}
                              className={`px-2 py-1 text-xs rounded ${getDomainColor(d)}`}
                            >
                              {d}
                            </span>
                          ))
                        )}
                        {topic.tags && topic.tags.length > 0 && (
                          <span className="px-2 py-1 text-xs rounded bg-gray-100 text-gray-600">
                            {topic.tags.length} tag{topic.tags.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Helper text */}
      {!showDropdown && !value && (
        <div className="mt-1 text-xs text-secondary">
          Click to see available topics or type to search
        </div>
      )}
    </div>
  );
};

export default TopicAutocomplete;
