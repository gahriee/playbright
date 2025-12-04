import React, { useState, useRef } from 'react';
import { FiX, FiCamera, FiUpload } from 'react-icons/fi';
import axios from 'axios';
import { ModularLoader } from './Loaders';
import ImageCropperModal from './ImageCropperModal';
import './StudentModal.scss';

const AddStudentModal = ({ isOpen, onClose, onSave }) => {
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

  const handleCropComplete = (croppedImageUrl, croppedBlob) => {
    // croppedImageUrl is the blob URL for preview
    // For sending to backend, we likely want the base64 or blob.
    // However, our backend controller expects a Base64 string for 'avatar'.
    // The ImageCropperModal returns a blob URL. We need to convert it back to base64 or modify the cropper.
    // Assuming ImageCropperModal returns a blob URL, we can fetch it and convert to base64.
    
    // Quick fix: let's assume we want to send the cropped data. 
    // Since we are inside the modal and have the blob logic, let's just use the preview URL for now 
    // BUT we need to actually get the base64 from the cropped canvas in the cropper.
    // For this implementation, let's assume the child component passes the base64 or we convert the blob.
    
    // Let's rely on the fact that ImageCropperModal gave us a Blob URL.
    fetch(croppedImageUrl)
      .then(res => res.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setAvatarPreview(reader.result); // This will be the base64 string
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
      // API call expects JSON body
      const payload = { 
        ...formData, 
        avatar: avatarPreview // This is the Base64 string
      };

      const response = await axios.post('http://localhost:3000/api/students', payload);
      
      onSave(response.data);
      setIsSubmitting(false);
      onClose();
      
      // Reset Form
      setFormData({
        name: '', email: '', studentId: '', gender: 'Male',
        grade: '', dob: '', parentName: '', parentContact: '', address: ''
      });
      setAvatarPreview(null);

    } catch (err) {
      setIsSubmitting(false);
      const errMsg = err.response?.data?.message || "Failed to add student";
      setError(errMsg);
    }
  };

  return (
    <>
      <div className="modal-backdrop">
        <div className="modal-content large-modal">
          
          <div className="modal-header">
            <h3>Add New Student</h3>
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
                  <span className="helper-text">Click to upload photo</span>
                </div>

                <div className="personal-fields-grid">
                  <div className="form-group full-width">
                    <label>Full Name *</label>
                    <input name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Sophia Anderson" />
                  </div>

                  <div className="form-group">
                    <label>Student ID *</label>
                    <input name="studentId" value={formData.studentId} onChange={handleChange} required placeholder="ST-2024-XXX" />
                  </div>

                  <div className="form-group">
                    <label>Email *</label>
                    <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="student@school.edu" />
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
                    <input name="grade" value={formData.grade} onChange={handleChange} placeholder="e.g. Grade 10 - A" />
                  </div>
                </div>
              </div>

              {/* --- DIVIDER --- */}
              <div className="section-divider">Guardian Information</div>

              {/* --- BOTTOM SECTION --- */}
              <div className="bottom-fields-grid">
                <div className="form-group">
                  <label>Parent/Guardian Name</label>
                  <input name="parentName" value={formData.parentName} onChange={handleChange} placeholder="Guardian Name" />
                </div>

                <div className="form-group">
                  <label>Contact Number</label>
                  <input name="parentContact" value={formData.parentContact} onChange={handleChange} placeholder="+1 555-0000" />
                </div>

                <div className="form-group full-width">
                  <label>Home Address</label>
                  <textarea 
                    name="address" 
                    value={formData.address} 
                    onChange={handleChange} 
                    rows="2"
                    placeholder="Street address, City, State..."
                  />
                </div>
              </div>

            </div>

            <div className="modal-footer">
              <button type="button" className="btn-cancel" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </button>
              <button type="submit" className="btn-save" disabled={isSubmitting}>
                {isSubmitting ? <ModularLoader size="small" color="white" /> : 'Add Student'}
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

export default AddStudentModal;