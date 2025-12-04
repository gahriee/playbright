import React, { useState, useRef, useEffect } from 'react';
import { FiChevronDown } from 'react-icons/fi';
import './CustomSelect.scss';

const CustomSelect = ({ options, value, onChange, icon, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (optionValue) => {
    onChange(optionValue); // Pass value directly, not event
    setIsOpen(false);
  };

  // Find the label for the current value
  const currentOption = options.find(opt => opt.value === value);
  const displayLabel = currentOption ? currentOption.label : placeholder || "Select...";

  return (
    <div className="custom-select-container" ref={containerRef}>
      <div 
        className={`select-trigger ${isOpen ? 'is-open' : ''}`} 
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="selected-text">
          {icon && <span className="icon-prefix">{icon}</span>}
          <span>{displayLabel}</span>
        </div>
        <FiChevronDown className={`arrow-icon ${isOpen ? 'open' : ''}`} />
      </div>

      {isOpen && (
        <div className="select-dropdown">
          {options.map((option) => (
            <div 
              key={option.value} 
              className={`select-option ${value === option.value ? 'selected' : ''}`}
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomSelect;