import React from 'react';
import { Search, Filter } from 'lucide-react';

const Filters = ({ searchTerm, setSearchTerm, statusFilter, setStatusFilter, priorityFilter, setPriorityFilter }) => {
  return (
    <div className="glass" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '2rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center' }}>
      <div style={{ flex: 2, position: 'relative' }}>
        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '0.8rem', color: '#94a3b8' }} />
        <input 
          type="text" 
          placeholder="Search by name or property..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ paddingLeft: '3rem', marginBottom: 0 }}
        />
      </div>
      
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <Filter size={20} color="#94a3b8" />
        <select 
          value={statusFilter} 
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ marginBottom: 0 }}
        >
          <option value="All Status">All Status</option>
          {['New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed', 'Lost'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>
      
      <div style={{ flex: 1 }}>
        <select 
          value={priorityFilter} 
          onChange={(e) => setPriorityFilter(e.target.value)}
          style={{ marginBottom: 0 }}
        >
          <option value="All Priority">All Priority</option>
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
        </select>
      </div>
    </div>
  );
};

export default Filters;
