import React from 'react';
import './Loaders.scss';

/**
 * ComponentLoader
 * Use this for full-page loads or large container states (e.g., auth check, dashboard load).
 * It features a backdrop blur and a brand-colored orbital animation.
 */
export const ComponentLoader = ({ message = "Loading..." }) => {
  return (
    <div className="loader-overlay">
      <div className="loader-container">
        <div className="orbital-spinner">
          <div className="orbit orbit-1"></div>
          <div className="orbit orbit-2"></div>
          <div className="orbit orbit-3"></div>
          <div className="core"></div>
        </div>
        <h4 className="loader-message">{message}</h4>
      </div>
    </div>
  );
};

/**
 * ModularLoader
 * Use this for smaller sections like charts, tables, or buttons.
 * @param {string} size - 'small', 'medium' (default), or 'large'
 */
export const ModularLoader = ({ size = 'medium', color = 'primary' }) => {
  return (
    <div className={`modular-loader-wrapper size-${size}`}>
      <svg className={`circular-spinner ${color}`} viewBox="25 25 50 50">
        <circle 
          className="path" 
          cx="50" 
          cy="50" 
          r="20" 
          fill="none" 
          strokeWidth="5" 
        />
      </svg>
    </div>
  );
};