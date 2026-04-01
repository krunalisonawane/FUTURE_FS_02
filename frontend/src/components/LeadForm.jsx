import React, { useState, useEffect } from 'react';
import { X, Upload, FileText, Image as ImageIcon } from 'lucide-react';

const LeadForm = ({ isOpen, onClose, onSubmit, leadToEdit }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    propertyInterest: '',
    budget: '',
    leadSource: '',
    priority: 'Warm',
    status: 'New',
    followUpDate: '',
  });

  const [idProof, setIdProof] = useState(null);
  const [propertyImages, setPropertyImages] = useState([]);

  useEffect(() => {
    if (leadToEdit) {
      setFormData({
        ...leadToEdit,
        followUpDate: leadToEdit.followUpDate ? new Date(leadToEdit.followUpDate).toISOString().split('T')[0] : ''
      });
    } else {
      setFormData({
        name: '',
        phone: '',
        email: '',
        propertyInterest: '',
        budget: '',
        leadSource: '',
        priority: 'Warm',
        status: 'New',
        followUpDate: '',
      });
      setIdProof(null);
      setPropertyImages([]);
    }
  }, [leadToEdit, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleIdProofChange = (e) => {
    setIdProof(e.target.files[0]);
  };

  const handlePropertyImagesChange = (e) => {
    setPropertyImages(Array.from(e.target.files));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Create FormData 
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'notes' && Array.isArray(formData[key])) {
        data.append(key, JSON.stringify(formData[key]));
      } else if (key === '_id') {
        data.append(key, formData[key]);
      } else {
        data.append(key, formData[key]);
      }
    });

    if (idProof) data.append('idProof', idProof);
    propertyImages.forEach(file => {
      data.append('propertyImages', file);
    });

    onSubmit(data);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content glass">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>{leadToEdit ? 'Edit Lead' : 'Add New Lead'}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Enter lead details and upload documents</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><X size={24} /></button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div>
              <label>Phone Number</label>
              <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div>
              <label>Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div>
              <label>Property Interest</label>
              <input type="text" name="propertyInterest" value={formData.propertyInterest} onChange={handleChange} required />
            </div>
            <div>
              <label>Budget ($)</label>
              <input type="number" name="budget" value={formData.budget} onChange={handleChange} required />
            </div>
            <div>
              <label>Lead Source</label>
              <input type="text" name="leadSource" value={formData.leadSource} onChange={handleChange} required />
            </div>
            <div>
              <label>Priority</label>
              <select name="priority" value={formData.priority} onChange={handleChange}>
                <option value="Hot">Hot</option>
                <option value="Warm">Warm</option>
                <option value="Cold">Cold</option>
              </select>
            </div>
            <div>
              <label>Follow-up Date</label>
              <input type="date" name="followUpDate" value={formData.followUpDate} onChange={handleChange} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.75rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={16} /> ID Proof (PDF/Image)
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="file" 
                  onChange={handleIdProofChange} 
                  style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer', marginBottom: 0 }}
                />
                <div style={{ 
                  background: 'rgba(255,255,255,0.05)', 
                  border: '1px dashed var(--glass-border)', 
                  borderRadius: '8px', 
                  padding: '0.75rem',
                  fontSize: '0.85rem',
                  color: idProof ? 'var(--text-main)' : 'var(--text-muted)',
                  textAlign: 'center'
                }}>
                  {idProof ? idProof.name : 'Choose file...'}
                </div>
              </div>
            </div>
            <div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ImageIcon size={16} /> Property Images
              </label>
              <div style={{ position: 'relative' }}>
                <input 
                  type="file" 
                  multiple 
                  onChange={handlePropertyImagesChange} 
                  style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer', marginBottom: 0 }}
                />
                <div style={{ 
                  background: 'rgba(255,255,255,0.05)', 
                  border: '1px dashed var(--glass-border)', 
                  borderRadius: '8px', 
                  padding: '0.75rem',
                  fontSize: '0.85rem',
                  color: propertyImages.length > 0 ? 'var(--text-main)' : 'var(--text-muted)',
                  textAlign: 'center'
                }}>
                  {propertyImages.length > 0 ? `${propertyImages.length} files selected` : 'Choose files...'}
                </div>
              </div>
            </div>
          </div>
          
          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
              {leadToEdit ? 'Update Lead' : 'Create Lead'}
            </button>
            <button type="button" onClick={onClose} className="btn" style={{ background: 'rgba(255,255,255,0.05)', color: 'white' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LeadForm;
