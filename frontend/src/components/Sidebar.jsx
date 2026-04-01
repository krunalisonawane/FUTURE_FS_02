import React from 'react';
import { LayoutDashboard, Users, Kanban, PlusCircle, Radar } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab, onAddLead }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: 'leads', label: 'All Leads', icon: <Users size={20} /> },
    { id: 'kanban', label: 'Kanban Board', icon: <Kanban size={20} /> },
    { id: 'action-center', label: 'Action Center', icon: <Radar size={20} /> },
  ];

  return (
    <div className="sidebar glass">
      <div style={{ marginBottom: '3rem' }}>
        <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#6366f1', letterSpacing: '-0.5px' }}>
          AG <span style={{ color: '#fff' }}>CRM</span>
        </div>
        <p style={{ fontSize: '0.72rem', color: '#475569', marginTop: '0.25rem' }}>Real Estate Lead Manager</p>
      </div>

      <nav>
        <p style={{ fontSize: '0.7rem', color: '#475569', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700, marginBottom: '0.75rem', paddingLeft: '1rem' }}>Navigation</p>
        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: '1rem',
              padding: '0.875rem 1rem', borderRadius: '12px', cursor: 'pointer',
              marginBottom: '0.35rem', transition: 'all 0.2s ease',
              background: activeTab === item.id ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
              color: activeTab === item.id ? '#6366f1' : '#64748b',
              borderLeft: activeTab === item.id ? '3px solid #6366f1' : '3px solid transparent',
            }}
          >
            {item.icon}
            <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{item.label}</span>
          </div>
        ))}

        <div style={{ margin: '1.5rem 0' }}>
          <div
            onClick={onAddLead}
            style={{
              display: 'flex', alignItems: 'center', gap: '0.75rem',
              padding: '0.875rem 1.25rem', borderRadius: '12px', cursor: 'pointer',
              background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
              color: 'white', fontWeight: '600', fontSize: '0.9rem',
              boxShadow: '0 4px 15px rgba(99, 102, 241, 0.35)',
              transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            }}
            onMouseOver={e => e.currentTarget.style.transform = 'translateY(-2px)'}
            onMouseOut={e => e.currentTarget.style.transform = 'none'}
          >
            <PlusCircle size={20} />
            <span>Add New Lead</span>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
