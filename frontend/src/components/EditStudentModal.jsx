import React, { useState, useEffect, useRef } from 'react';
import { FiX, FiCamera, FiUpload } from 'react-icons/fi';
import axios from 'axios';
import { ModularLoader } from './Loaders';
import ImageCropperModal from './ImageCropperModal';
import './StudentModal.scss';

const EditStudentModal = ({ isOpen, onClose, onSave, student }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    studentId: '',
    gender: 'Male',
    grade: '',
    dob: '',
    parentName: '',
    parentContact: '',
    address: ''
  });
  
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [tempImageSrc, setTempImageSrc] = useState(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const fileInputRef = useRef(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        email: student.email || '',
        studentId: student.studentId || '',
        gender: student.gender || 'Male',
        grade: student.grade || '',
        dob: student.dob ? student.dob.split('T')[0] : '',
        parentName: student.parentName || '',
        parentContact: student.parentContact || '',
        address: student.address || ''
      });
      setAvatarPreview(student.avatar || null);
    }
  }, [student]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setTempImageSrc(reader.result);
        setIsCropperOpen(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const handleCropComplete = (croppedImageUrl) => {
    fetch(croppedImageUrl)
      .then(res => res.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setAvatarPreview(reader.result);
        };
        reader.readAsDataURL(blob);
      });
    setIsCropperOpen(false);
  };

  const handleCropCancel = () => {
    setIsCropperOpen(false);
    setTempImageSrc(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      const payload = { 
        ...formData, 
        avatar: avatarPreview // Will be sent as Base64 (new) or URL (existing)
      };

      const id = student.id || student._id;
      const response = await axios.put(`http://localhost:3000/api/students/${id}`, payload);

      onSave(response.data);
      setIsSubmitting(false);
      onClose();

    } catch (err) {
      setIsSubmitting(false);
      const errMsg = err.response?.data?.message || "Failed to update student";
      setError(errMsg);
    }
  };

  return (
    <>
      <div className="modal-backdrop">
        <div className="modal-content large-modal">
          
          <div className="modal-header">
            <h3>Edit Student Details</h3>
            <button className="close-btn" onClick={onClose}>
              <FiX />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="modal-body-scrollable">
              
              {error && <div className="error-banner">{error}</div>}

              {/* --- TOP SECTION --- */}
              <div className="form-section-split">
                
                <div className="avatar-wrapper">
                  <div className="avatar-preview" onClick={() => fileInputRef.current.click()}>
                    {avatarPreview ? (
                      <img src={avatarPreview} alt="Preview" />
                    ) : (
                      <div className="placeholder">
                        <FiCamera />
                      </div>
                    )}
                    <div className="overlay">
                      <FiUpload />
                    </div>
                  </div>
                  <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" hidden />
                  <span className="helper-text">Change Photo</span>
                </div>

                <div className="personal-fields-grid">
                  <div className="form-group full-width">
                    <label>Full Name *</label>
                    <input name="name" value={formData.name} onChange={handleChange} required />
                  </div>

                  <div className="form-group">
                    <label>Student ID *</label>
                    <input name="studentId" value={formData.studentId} onChange={handleChange} required />
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                  </div>

                  <div className="form-group">
                    <label>Gender</label>
                    <select name="gender" value={formData.gender} onChange={handleChange}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Date of Birth</label>
                    <input type="date" name="dob" value={formData.dob} onChange={handleChange} />
                  </div>

                  <div className="form-group full-width">
                    <label>Grade/Section</label>
                    <input name="grade" value={formData.grade} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {/* --- DIVIDER --- */}
              <div className="section-divider">Guardian Information</div>

              {/* --- BOTTOM SECTION --- */}
              <div className="bottom-fields-grid">
                <div className="form-group">
                  <label>Parent Name</label>
                  <input name="parentName" value={formData.parentName} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Contact Number</label>
                  <input name="parentContact" value={formData.parentContact} onChange={handleChange} />
                </div>

                <div className="form-group full-width">
                  <label>Home Address</label>
                  <textarea name="address" value={formData.address} onChange={handleChange} rows="2" />
                </div>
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

      <ImageCropperModal 
        isOpen={isCropperOpen}
        imageSrc={tempImageSrc}
        onCancel={handleCropCancel}
        onCropComplete={handleCropComplete}
      />
    </>
  );
};

export default EditStudentModal;