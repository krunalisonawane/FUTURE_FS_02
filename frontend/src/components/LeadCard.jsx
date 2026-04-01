import React, { useState } from 'react';
import { Phone, Mail, MapPin, DollarSign, Calendar, Edit, Trash2, ChevronDown, CheckCircle, FileText, ExternalLink, PhoneCall, Clock3 } from 'lucide-react';
import CallLogModal from './CallLogModal';

const API_BASE_URL = 'http://localhost:5000/';

const LeadCard = ({ lead, onUpdateStatus, onDelete, onEdit, onAddNote, onAddCallLog, onUpdateCallLog, onDeleteCallLog }) => {
  const [showNotes, setShowNotes] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [showCallLogs, setShowCallLogs] = useState(false);
  const [isCallLogModalOpen, setIsCallLogModalOpen] = useState(false);
  const [callLogToEdit, setCallLogToEdit] = useState(null);

  const priorityClass = lead.priority.toLowerCase();
  
  const handleAddNote = () => {
    if (newNote.trim()) {
      onAddNote(lead._id, newNote);
      setNewNote('');
    }
  };

  const getFileUrl = (path) => {
    if (!path) return null;
    return `${API_BASE_URL}${path.replace(/\\/g, '/')}`;
  };

  const sortedCallLogs = [...(lead.callLogs || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  const isToday = (value) => new Date(value).toDateString() === new Date().toDateString();

  const openAddCallLog = () => {
    setCallLogToEdit(null);
    setIsCallLogModalOpen(true);
  };

  const openEditCallLog = (callLog) => {
    setCallLogToEdit(callLog);
    setIsCallLogModalOpen(true);
  };

  const handleCallLogSubmit = async (payload) => {
    if (callLogToEdit) {
      await onUpdateCallLog(lead._id, callLogToEdit._id, payload);
    } else {
      await onAddCallLog(lead._id, payload);
    }
    setIsCallLogModalOpen(false);
    setCallLogToEdit(null);
  };

  return (
    <>
    <div className={`lead-card glass ${priorityClass}`}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{lead.name}</h3>
          <span className="badge badge-status">{lead.status}</span>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={() => onEdit(lead)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}><Edit size={18} /></button>
          <button onClick={() => onDelete(lead._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}><Trash2 size={18} /></button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', fontSize: '0.875rem', color: '#cbd5e1', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={16} color="#6366f1" /> {lead.propertyInterest}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <DollarSign size={16} color="#10b981" /> ${Number(lead.budget).toLocaleString()}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Phone size={16} color="#94a3b8" /> {lead.phone}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
           <Mail size={16} color="#94a3b8" /> {lead.email}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Calendar size={16} color="#3b82f6" /> {lead.followUpDate ? new Date(lead.followUpDate).toLocaleDateString() : 'No date'}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ color: '#94a3b8' }}>Source:</span> {lead.leadSource}
        </div>
      </div>

      {/* Documents Section */}
      {(lead.idProof || (lead.propertyImages && lead.propertyImages.length > 0)) && (
        <div style={{ marginBottom: '1.5rem', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Documents</p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {lead.idProof && (
              <a 
                href={getFileUrl(lead.idProof)} 
                target="_blank" 
                rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--primary)', fontSize: '0.85rem' }}
              >
                <FileText size={16} /> ID Proof <ExternalLink size={12} />
              </a>
            )}

            {lead.propertyImages && lead.propertyImages.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                {lead.propertyImages.map((img, i) => (
                  <a key={i} href={getFileUrl(img)} target="_blank" rel="noopener noreferrer">
                    <img 
                      src={getFileUrl(img)} 
                      alt={`Property ${i + 1}`} 
                      style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--glass-border)' }} 
                    />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ marginBottom: '1rem' }}>
        <label>Update Status</label>
        <select 
          value={lead.status} 
          onChange={(e) => onUpdateStatus(lead._id, e.target.value)}
          style={{ marginBottom: 0, padding: '0.5rem' }}
        >
          {['New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed', 'Lost'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="notes-section">
        <button 
          onClick={() => setShowNotes(!showNotes)}
          style={{ 
            width: '100%', 
            background: 'rgba(255,255,255,0.05)', 
            border: 'none', 
            color: '#94a3b8', 
            padding: '0.75rem', 
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer'
          }}
        >
          <span>Notes ({lead.notes?.length || 0})</span>
          <ChevronDown size={16} style={{ transform: showNotes ? 'rotate(180deg)' : 'none', transition: '0.3s' }} />
        </button>
        
        {showNotes && (
          <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
            <div style={{ maxHeight: '150px', overflowY: 'auto', marginBottom: '1rem' }}>
              {lead.notes?.map((note, i) => (
                <p key={i} style={{ fontSize: '0.875rem', marginBottom: '0.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  {note}
                </p>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                placeholder="Add a note..." 
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                style={{ marginBottom: 0, fontSize: '0.875rem' }}
              />
              <button 
                onClick={handleAddNote}
                style={{ background: '#6366f1', border: 'none', color: 'white', borderRadius: '8px', padding: '0 1rem' }}
              >
                <CheckCircle size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="call-logs-section">
        <button
          onClick={() => setShowCallLogs(!showCallLogs)}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.05)',
            border: 'none',
            color: '#94a3b8',
            padding: '0.75rem',
            borderRadius: '8px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            marginTop: '1rem'
          }}
        >
          <span>Call Logs ({sortedCallLogs.length})</span>
          <ChevronDown size={16} style={{ transform: showCallLogs ? 'rotate(180deg)' : 'none', transition: '0.3s' }} />
        </button>

        {showCallLogs && (
          <div className="call-log-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '0.75rem' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Latest calls appear first.</p>
              <button type="button" className="btn btn-primary" style={{ padding: '0.55rem 0.9rem' }} onClick={openAddCallLog}>
                Add Call Log
              </button>
            </div>

            {sortedCallLogs.length === 0 ? (
              <div className="call-log-empty">No calls logged yet for this lead.</div>
            ) : (
              <div className="call-log-list">
                {sortedCallLogs.map((callLog) => (
                  <div key={callLog._id} className={`call-log-item ${isToday(callLog.date) ? 'recent' : ''}`}>
                    <div className="call-log-line" />
                    <div className="call-log-dot" />
                    <div className="call-log-body">
                      <div className="call-log-header">
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.3rem', flexWrap: 'wrap' }}>
                            <PhoneCall size={15} color="#38bdf8" />
                            <strong style={{ fontSize: '0.9rem' }}>{new Date(callLog.date).toLocaleString()}</strong>
                            {isToday(callLog.date) && <span className="call-log-badge">Today</span>}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                            <Clock3 size={13} />
                            <span>{callLog.duration} min</span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.45rem' }}>
                          <button onClick={() => openEditCallLog(callLog)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                            <Edit size={15} />
                          </button>
                          <button onClick={() => onDeleteCallLog(lead._id, callLog._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                      <p className="call-log-notes">{callLog.notes}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    <CallLogModal
      isOpen={isCallLogModalOpen}
      onClose={() => { setIsCallLogModalOpen(false); setCallLogToEdit(null); }}
      onSubmit={handleCallLogSubmit}
      initialValues={callLogToEdit}
    />
    </>
  );
};

export default LeadCard;
