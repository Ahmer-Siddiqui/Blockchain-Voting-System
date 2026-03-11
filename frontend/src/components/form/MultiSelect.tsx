import { useEffect, useRef, useState } from 'react';

interface Option {
  label: string;
  value: string;
  selected: boolean;
}

interface MultiSelectProps {
  options: Option[];
  placeholder?: string;
  onChange: (values: string[]) => void;
  className?: string;
  defaultValue?: string[];
  loading?: boolean;
  disabled?: boolean;
  isSearchInput?: boolean;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  placeholder = 'Select options...',
  onChange,
  className = '',
  defaultValue = [],
  loading = false,
  disabled = false,
  isSearchInput = true
}) => {
  const [selectedValues, setSelectedValues] = useState<string[]>(defaultValue);
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter options based on search term and exclude already selected
  const filteredOptions = options.filter(
    (option) =>
      option.label.toLowerCase().includes(searchTerm.toLowerCase()) &&
      !selectedValues.includes(option.value)
  );

  // Handle selecting an option
  const handleSelect = (value: string) => {
    const newValues = [...selectedValues, value];
    setSelectedValues(newValues);
    onChange(newValues);
    setSearchTerm('');
    inputRef.current?.focus();
  };

  // Handle removing a selected option
  const handleRemove = (value: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newValues = selectedValues.filter((v) => v !== value);
    setSelectedValues(newValues);
    onChange(newValues);
  };

  // Handle clicking outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setSearchTerm('');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Sync with defaultValue changes
  useEffect(() => {
    setSelectedValues(defaultValue);
  }, [loading]);

  // Get label for a value
  const getLabel = (value: string) => {
    return options.find((opt) => opt.value === value)?.label || value;
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && searchTerm === '' && selectedValues.length > 0) {
      const newValues = selectedValues.slice(0, -1);
      setSelectedValues(newValues);
      onChange(newValues);
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      setSearchTerm('');
    }
    if (e.key === 'Enter' && filteredOptions.length > 0) {
      e.preventDefault();
      handleSelect(filteredOptions[0].value);
    }
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Main Select Container */}
      <div
        className={`min-h-11 w-full rounded-lg border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-theme-xs
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-text'}
          dark:border-gray-700 dark:bg-gray-900
        `}
        onClick={() => {
          if (!disabled) {
            setIsOpen(true);
            inputRef.current?.focus();
          }
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Selected Tags */}
          {selectedValues.map((value) => (
            <span
              key={value}
              className="inline-flex items-center gap-1 rounded-md bg-brand-50 px-2 py-1 text-xs font-medium text-brand-700 dark:bg-brand-500/20 dark:text-brand-300"
            >
              {getLabel(value)}
              {!disabled && (
                <button
                  type="button"
                  onClick={(e) => handleRemove(value, e)}
                  className="ml-0.5 rounded-full p-0.5 hover:bg-brand-100 dark:hover:bg-brand-500/30"
                >
                  <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                    <path
                      d="M3 3L9 9M9 3L3 9"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              )}
            </span>
          ))}

          {isSearchInput ? (
            <>
              {/* Search Input */}
              <input
                ref={inputRef}
                type="text"
                className="min-w-[50px] flex-1 outline-none border-none bg-transparent p-1 text-sm text-gray-800 placeholder:text-gray-400 focus:outline-none dark:text-white/90 dark:placeholder:text-white/30"
                placeholder={selectedValues.length === 0 ? placeholder : ''}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setIsOpen(true)}
                onKeyDown={handleKeyDown}
                disabled={disabled}
              />
            </>
          ) : null}

          {/* Dropdown Arrow */}
          <div className="ml-auto flex items-center gap-1">
            {selectedValues.length > 0 && !disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedValues([]);
                  onChange([]);
                }}
                className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              >
                <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M4 4L12 12M12 4L4 12"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            )}
            <svg
              className={`h-4 w-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              viewBox="0 0 16 16"
              fill="none"
            >
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Dropdown Menu */}
      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-900">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <div
                key={option.value}
                className="cursor-pointer px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </div>
            ))
          ) : (
            <div className="px-3 py-2 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm ? 'No options found' : 'All options selected'}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
