import React, { useState } from 'react';
import axios from 'axios';
import { Users, Flame, Sun, Cloud, CheckCircle, Clock, TrendingUp, AlertCircle, Download } from 'lucide-react';

const API_URL = 'http://localhost:5000/api/leads/export';

const ProgressBar = ({ value, max, color }) => (
  <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '999px', height: '8px', overflow: 'hidden', marginTop: '0.5rem' }}>
    <div style={{
      width: `${max === 0 ? 0 : (value / max) * 100}%`,
      height: '100%',
      background: color,
      borderRadius: '999px',
      transition: 'width 0.8s ease'
    }} />
  </div>
);

const Dashboard = ({ leads }) => {
  const [exportFormat, setExportFormat] = useState('xlsx');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState('');
  const today = new Date().toDateString();
  const followUpsToday = leads.filter(l => l.followUpDate && new Date(l.followUpDate).toDateString() === today);

  const priorityColors = { Hot: '#ef4444', Warm: '#eab308', Cold: '#3b82f6' };
  const statusColors = {
    'New': '#6366f1', 'Contacted': '#3b82f6', 'Site Visit': '#f59e0b',
    'Negotiation': '#ef4444', 'Closed': '#10b981', 'Lost': '#64748b'
  };

  const stats = [
    { label: 'Total Leads', value: leads.length, icon: <Users size={22} />, color: '#6366f1' },
    { label: 'Hot Leads', value: leads.filter(l => l.priority === 'Hot').length, icon: <Flame size={22} />, color: '#ef4444' },
    { label: 'Warm Leads', value: leads.filter(l => l.priority === 'Warm').length, icon: <Sun size={22} />, color: '#eab308' },
    { label: 'Cold Leads', value: leads.filter(l => l.priority === 'Cold').length, icon: <Cloud size={22} />, color: '#3b82f6' },
    { label: 'Closed Deals', value: leads.filter(l => l.status === 'Closed').length, icon: <CheckCircle size={22} />, color: '#10b981' },
    { label: "Follow-ups Today", value: followUpsToday.length, icon: <Clock size={22} />, color: '#f59e0b' },
  ];

  const priorities = ['Hot', 'Warm', 'Cold'];
  const statuses = ['New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed', 'Lost'];

  const handleExport = async () => {
    try {
      setIsExporting(true);
      setExportMessage('');
      const response = await axios.get(`${API_URL}?format=${exportFormat}`, {
        responseType: 'blob',
      });

      const blob = new Blob([response.data], {
        type: response.headers['content-type'] || 'application/octet-stream',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      const fileName = `leads_export_${new Date().toISOString().slice(0, 10)}.${exportFormat}`;
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setExportMessage(`Exported ${exportFormat.toUpperCase()} successfully.`);
    } catch (error) {
      console.error('Error exporting leads:', error);
      setExportMessage('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      <div className="dashboard-header">
        <div>
          <h1 style={{ marginBottom: '0.25rem', fontSize: '2rem' }}>Dashboard</h1>
          <p style={{ color: '#64748b', fontSize: '0.875rem' }}>Overview of your leads and performance</p>
        </div>
        <div className="dashboard-toolbar glass">
          <span className="toolbar-label">Export</span>
          <div className="export-controls">
            <select value={exportFormat} onChange={(e) => setExportFormat(e.target.value)} style={{ marginBottom: 0, minWidth: '110px' }}>
              <option value="xlsx">Excel</option>
              <option value="csv">CSV</option>
            </select>
            <button type="button" className="btn btn-primary" onClick={handleExport} disabled={isExporting}>
              <Download size={16} />
              <span>{isExporting ? 'Exporting...' : 'Export Data'}</span>
            </button>
          </div>
        </div>
      </div>
      {exportMessage && (
        <div className={`export-message ${exportMessage.includes('failed') ? 'error' : 'success'}`}>
          {exportMessage}
        </div>
      )}

      {/* Stats Grid */}
      <div className="dashboard-grid" style={{ marginBottom: '2rem' }}>
        {stats.map((stat, i) => (
          <div key={i} className="stat-card glass" style={{ position: 'relative', overflow: 'hidden', cursor: 'default' }}>
            <div style={{
              position: 'absolute', top: '-16px', right: '-16px', width: '70px', height: '70px',
              borderRadius: '50%', background: stat.color + '15'
            }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: stat.color + '20', display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color
              }}>{stat.icon}</div>
              <div style={{ textAlign: 'left' }}>
                <p style={{ fontSize: '1.8rem', fontWeight: 800, color: stat.color, lineHeight: 1 }}>{stat.value}</p>
                <h3 style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.25rem', textTransform: 'none' }}>{stat.label}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Today's Follow-ups */}
      {followUpsToday.length > 0 && (
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <AlertCircle size={20} color="#f59e0b" />
            <h2 style={{ fontSize: '1.1rem', color: '#f59e0b' }}>Today's Follow-ups ({followUpsToday.length})</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '0.75rem' }}>
            {followUpsToday.map(lead => (
              <div key={lead._id} style={{
                background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245,158,11,0.2)',
                borderRadius: '10px', padding: '0.875rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9rem' }}>{lead.name}</p>
                  <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{lead.propertyInterest}</p>
                </div>
                <span style={{
                  fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '999px',
                  background: '#f59e0b22', color: '#f59e0b', fontWeight: 600
                }}>{lead.status}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
        {/* Priority Breakdown */}
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <TrendingUp size={20} color="#6366f1" />
            <h2 style={{ fontSize: '1rem' }}>Lead Priority Breakdown</h2>
          </div>
          {priorities.map(p => {
            const count = leads.filter(l => l.priority === p).length;
            return (
              <div key={p} style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                  <span style={{ color: '#cbd5e1' }}>{p}</span>
                  <span style={{ fontWeight: 700, color: priorityColors[p] }}>{count}</span>
                </div>
                <ProgressBar value={count} max={leads.length} color={priorityColors[p]} />
              </div>
            );
          })}
        </div>

        {/* Pipeline Status */}
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <CheckCircle size={20} color="#10b981" />
            <h2 style={{ fontSize: '1rem' }}>Sales Pipeline</h2>
          </div>
          {statuses.map(s => {
            const count = leads.filter(l => l.status === s).length;
            return (
              <div key={s} style={{ marginBottom: '0.875rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem' }}>
                  <span style={{ color: '#cbd5e1' }}>{s}</span>
                  <span style={{ fontWeight: 700, color: statusColors[s] }}>{count}</span>
                </div>
                <ProgressBar value={count} max={leads.length} color={statusColors[s]} />
              </div>
            );
          })}
        </div>
      </div>

      {/* Conversion Rate */}
      {leads.length > 0 && (
        <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 style={{ fontSize: '1rem', marginBottom: '0.25rem' }}>Conversion Rate</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.8rem' }}>Leads closed out of total leads</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#10b981', lineHeight: 1 }}>
                {Math.round((leads.filter(l => l.status === 'Closed').length / leads.length) * 100)}%
              </p>
            </div>
            <div style={{
              width: '80px', height: '80px', borderRadius: '50%',
              background: `conic-gradient(#10b981 ${(leads.filter(l => l.status === 'Closed').length / leads.length) * 360}deg, rgba(255,255,255,0.05) 0deg)`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircle size={24} color="#10b981" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
