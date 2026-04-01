import React, { useEffect, useState } from 'react';
import { X, PhoneCall } from 'lucide-react';

const toDateTimeInputValue = (value) => {
  if (!value) return '';
  const date = new Date(value);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
};

const CallLogModal = ({ isOpen, onClose, onSubmit, initialValues }) => {
  const [formData, setFormData] = useState({
    date: '',
    duration: '',
    notes: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    setFormData({
      date: initialValues?.date ? toDateTimeInputValue(initialValues.date) : '',
      duration: initialValues?.duration ?? '',
      notes: initialValues?.notes ?? '',
    });
  }, [initialValues, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      date: new Date(formData.date).toISOString(),
      duration: Number(formData.duration),
      notes: formData.notes.trim(),
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem' }}>{initialValues ? 'Edit Call Log' : 'Add Call Log'}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Capture the latest conversation with this lead.</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label>Date & Time</label>
              <input type="datetime-local" name="date" value={formData.date} onChange={handleChange} required />
            </div>
            <div>
              <label>Duration (minutes)</label>
              <input type="number" min="1" name="duration" value={formData.duration} onChange={handleChange} required />
            </div>
          </div>

          <div>
            <label>Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="5" required />
          </div>

          <div style={{ marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              <PhoneCall size={18} />
              <span>{initialValues ? 'Update Call Log' : 'Save Call Log'}</span>
            </button>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CallLogModal;
