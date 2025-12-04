import React, { useState, useEffect } from 'react';
import { FiX } from 'react-icons/fi';
import axios from 'axios';
import { ModularLoader } from './Loaders';
import './FacultyModal.scss';

const EditFacultyModal = ({ isOpen, onClose, onSave, faculty }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Teacher'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (faculty) {
      setFormData({
        name: faculty.name || '',
        email: faculty.email || '',
        role: faculty.role || 'Teacher'
      });
    }
  }, [faculty]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      const id = faculty.id || faculty._id;
      const response = await axios.put(`http://localhost:3000/api/faculty/${id}`, formData);
      
      onSave(response.data);
      setIsSubmitting(false);
      onClose();
    } catch (err) {
      setIsSubmitting(false);
      const errMsg = err.response?.data?.message || "Failed to update faculty";
      setError(errMsg);
    }
  };

  return (
    // REMOVED: onClick={onClose} from this div
    <div className="modal-backdrop">
      <div className="modal-content">
        
        <div className="modal-header">
          <h3>Edit Faculty Member</h3>
          <button className="close-btn" onClick={onClose}>
            <FiX />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            
            {error && (
              <div style={{ padding: '10px', background: '#fee', color: '#e53e3e', borderRadius: '5px', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="edit-name">Full Name</label>
              <input 
                type="text" 
                id="edit-name" 
                name="name" 
                required 
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-email">School Email</label>
              <input 
                type="email" 
                id="edit-email" 
                name="email" 
                required 
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="edit-role">Role</label>
              <select 
                id="edit-role" 
                name="role" 
                value={formData.role} 
                onChange={handleChange}
              >
                <option value="Teacher">Teacher</option>
                <option value="Admin">Admin</option>
              </select>
            </div>

          </div>

          <div className="modal-footer">
            <button type="button" className="btn-cancel" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn-save" disabled={isSubmitting}>
              {isSubmitting ? <ModularLoader size="small" color="white" /> : 'Save Changes'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default EditFacultyModal;