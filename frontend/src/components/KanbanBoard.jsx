import React, { useState } from 'react';
import { Phone, Mail, MapPin, DollarSign, Calendar, Edit, Trash2, GripVertical } from 'lucide-react';

const STATUSES = ['New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed', 'Lost'];

const STATUS_COLORS = {
  'New': '#6366f1',
  'Contacted': '#3b82f6',
  'Site Visit': '#f59e0b',
  'Negotiation': '#ef4444',
  'Closed': '#10b981',
  'Lost': '#64748b',
};

const KanbanCard = ({ lead, onEdit, onDelete, onDragStart }) => {
  const priorityColors = { Hot: '#ef4444', Warm: '#eab308', Cold: '#3b82f6' };
  const isFollowUpToday = lead.followUpDate &&
    new Date(lead.followUpDate).toDateString() === new Date().toDateString();

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, lead._id)}
      className={`kanban-card ${lead.priority.toLowerCase()}`}
      style={{
        background: 'rgba(30, 41, 59, 0.85)',
        border: `1px solid ${isFollowUpToday ? '#f59e0b' : 'rgba(255,255,255,0.08)'}`,
        borderRadius: '12px',
        padding: '1rem',
        marginBottom: '0.75rem',
        cursor: 'grab',
        transition: 'all 0.2s ease',
        position: 'relative',
        boxShadow: isFollowUpToday ? '0 0 12px rgba(245, 158, 11, 0.3)' : '0 2px 8px rgba(0,0,0,0.2)',
      }}
    >
      {/* Priority stripe */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px',
        borderRadius: '12px 0 0 12px',
        background: priorityColors[lead.priority]
      }} />

      <div style={{ paddingLeft: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <GripVertical size={14} color="#64748b" />
              <h4 style={{ fontSize: '0.9rem', fontWeight: 700 }}>{lead.name}</h4>
            </div>
            <span style={{
              fontSize: '0.7rem', padding: '0.15rem 0.5rem', borderRadius: '999px',
              background: `${priorityColors[lead.priority]}22`, color: priorityColors[lead.priority],
              fontWeight: 600, textTransform: 'uppercase'
            }}>{lead.priority}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.3rem' }}>
            <button onClick={() => onEdit(lead)} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}><Edit size={14} /></button>
            <button onClick={() => onDelete(lead._id)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}><Trash2 size={14} /></button>
          </div>
        </div>

        <div style={{ fontSize: '0.8rem', color: '#94a3b8', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <MapPin size={12} color="#6366f1" /> {lead.propertyInterest}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <DollarSign size={12} color="#10b981" /> ${Number(lead.budget).toLocaleString()}
          </div>
          {lead.followUpDate && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: isFollowUpToday ? '#f59e0b' : '#94a3b8' }}>
              <Calendar size={12} /> {new Date(lead.followUpDate).toLocaleDateString()}
              {isFollowUpToday && <span style={{ fontSize: '0.65rem', background: '#f59e0b22', color: '#f59e0b', padding: '0.1rem 0.4rem', borderRadius: '999px' }}>TODAY</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const KanbanBoard = ({ leads, onUpdateStatus, onEdit, onDelete }) => {
  const [draggedId, setDraggedId] = useState(null);
  const [draggingOver, setDraggingOver] = useState(null);

  const handleDragStart = (e, id) => {
    setDraggedId(id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, status) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDraggingOver(status);
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    if (draggedId) {
      const lead = leads.find(l => l._id === draggedId);
      if (lead && lead.status !== status) {
        onUpdateStatus(draggedId, status);
      }
    }
    setDraggedId(null);
    setDraggingOver(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDraggingOver(null);
  };

  return (
    <div className="kanban-page">
      <h1 style={{ marginBottom: '2rem', fontSize: '2rem' }}>Kanban Board</h1>
      <div className="kanban-scroll">
      <div className="kanban-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(6, minmax(220px, 1fr))',
        gap: '1rem',
        paddingBottom: '1rem',
      }}>
        {STATUSES.map(status => {
          const statusLeads = leads.filter(l => l.status === status);
          const isOver = draggingOver === status;
          return (
            <div
              key={status}
              onDragOver={(e) => handleDragOver(e, status)}
              onDrop={(e) => handleDrop(e, status)}
              onDragLeave={() => setDraggingOver(null)}
              style={{
                background: isOver ? `${STATUS_COLORS[status]}15` : 'rgba(15, 23, 42, 0.4)',
                border: `2px dashed ${isOver ? STATUS_COLORS[status] : 'rgba(255,255,255,0.06)'}`,
                borderRadius: '16px',
                padding: '1rem',
                minHeight: '300px',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Column Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: STATUS_COLORS[status] }} />
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: '#e2e8f0' }}>{status}</span>
                </div>
                <span style={{
                  background: STATUS_COLORS[status] + '22', color: STATUS_COLORS[status],
                  fontSize: '0.75rem', fontWeight: 700, padding: '0.15rem 0.5rem', borderRadius: '999px'
                }}>{statusLeads.length}</span>
              </div>

              {/* Cards */}
              {statusLeads.map(lead => (
                <KanbanCard
                  key={lead._id}
                  lead={lead}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                />
              ))}

              {statusLeads.length === 0 && (
                <div style={{ textAlign: 'center', color: '#334155', fontSize: '0.8rem', marginTop: '2rem' }}>
                  Drop leads here
                </div>
              )}
            </div>
          );
        })}
      </div>
      </div>
    </div>
  );
};

export default KanbanBoard;
