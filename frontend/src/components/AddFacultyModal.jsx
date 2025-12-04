import React, { useState } from 'react';
import { FiX } from 'react-icons/fi';
import axios from 'axios';
import { ModularLoader } from './Loaders';
import './FacultyModal.scss';

const AddFacultyModal = ({ isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Teacher'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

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
      const payload = { ...formData, status: 'Active' };
      const response = await axios.post('http://localhost:3000/api/faculty', payload);
      
      onSave(response.data);
      setIsSubmitting(false);
      onClose();
      setFormData({ name: '', email: '', role: 'Teacher' });
    } catch (err) {
      setIsSubmitting(false);
      const errMsg = err.response?.data?.message || "Failed to add faculty";
      setError(errMsg);
    }
  };

  return (
    // REMOVED: onClick={onClose} from this div
    <div className="modal-backdrop">
      <div className="modal-content">
        
        <div className="modal-header">
          <h3>Add New Faculty</h3>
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
              <label htmlFor="name">Full Name</label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                placeholder="e.g. Dr. John Doe" 
                required 
                value={formData.name}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">School Email</label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                placeholder="e.g. j.doe@playbright.edu" 
                required 
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="role">Role</label>
              <select 
                id="role" 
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
              {isSubmitting ? <ModularLoader size="small" color="white" /> : 'Add Faculty'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};

export default AddFacultyModal;