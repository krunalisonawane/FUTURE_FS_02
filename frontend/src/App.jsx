import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import LeadCard from './components/LeadCard';
import LeadForm from './components/LeadForm';
import Filters from './components/Filters';
import KanbanBoard from './components/KanbanBoard';
import ActionCenter from './components/ActionCenter';

const API_URL = 'http://localhost:5000/api/leads';

function App() {
  const [leads, setLeads] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [leadToEdit, setLeadToEdit] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [priorityFilter, setPriorityFilter] = useState('All Priority');

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const response = await axios.get(API_URL);
      setLeads(response.data);
    } catch (err) {
      console.error('Error fetching leads:', err);
    }
  };

  const handleCreateLead = async (formData) => {
    try {
      await axios.post(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchLeads();
      setIsFormOpen(false);
    } catch (err) {
      console.error('Error creating lead:', err);
    }
  };

  const handleUpdateLead = async (formData) => {
    try {
      const id = formData.get('_id');
      await axios.patch(`${API_URL}/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      fetchLeads();
      setIsFormOpen(false);
      setLeadToEdit(null);
    } catch (err) {
      console.error('Error updating lead:', err);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await axios.patch(`${API_URL}/${id}`, { status });
      fetchLeads();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  const handleAddNote = async (id, note) => {
    try {
      const lead = leads.find(l => l._id === id);
      const updatedNotes = [...(lead.notes || []), note];
      await axios.patch(`${API_URL}/${id}`, { notes: updatedNotes });
      fetchLeads();
    } catch (err) {
      console.error('Error adding note:', err);
    }
  };

  const handleDeleteLead = async (id) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        await axios.delete(`${API_URL}/${id}`);
        fetchLeads();
      } catch (err) {
        console.error('Error deleting lead:', err);
      }
    }
  };

  const handleAddCallLog = async (leadId, callLog) => {
    try {
      await axios.post(`${API_URL}/${leadId}/call-logs`, callLog);
      fetchLeads();
    } catch (err) {
      console.error('Error adding call log:', err);
    }
  };

  const handleUpdateCallLog = async (leadId, callLogId, updates) => {
    try {
      await axios.patch(`${API_URL}/${leadId}/call-logs/${callLogId}`, updates);
      fetchLeads();
    } catch (err) {
      console.error('Error updating call log:', err);
    }
  };

  const handleDeleteCallLog = async (leadId, callLogId) => {
    try {
      await axios.delete(`${API_URL}/${leadId}/call-logs/${callLogId}`);
      fetchLeads();
    } catch (err) {
      console.error('Error deleting call log:', err);
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch =
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.propertyInterest.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || lead.status === statusFilter;
    const matchesPriority = priorityFilter === 'All Priority' || lead.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const openEdit = (lead) => {
    setLeadToEdit(lead);
    setIsFormOpen(true);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-dark)' }}>
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onAddLead={() => { setLeadToEdit(null); setIsFormOpen(true); }}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <Dashboard leads={leads} />
        )}

        {activeTab === 'leads' && (
          <div>
            <h1 style={{ marginBottom: '0.25rem', fontSize: '2rem' }}>Manage Leads</h1>
            <p style={{ color: '#64748b', marginBottom: '2rem', fontSize: '0.875rem' }}>View and manage all your leads</p>

            <Filters
              searchTerm={searchTerm} setSearchTerm={setSearchTerm}
              statusFilter={statusFilter} setStatusFilter={setStatusFilter}
              priorityFilter={priorityFilter} setPriorityFilter={setPriorityFilter}
            />

            <div className="leads-grid">
              {filteredLeads.map(lead => (
                <LeadCard
                  key={lead._id}
                  lead={lead}
                  onUpdateStatus={handleUpdateStatus}
                  onDelete={handleDeleteLead}
                  onEdit={openEdit}
                  onAddNote={handleAddNote}
                  onAddCallLog={handleAddCallLog}
                  onUpdateCallLog={handleUpdateCallLog}
                  onDeleteCallLog={handleDeleteCallLog}
                />
              ))}
              {filteredLeads.length === 0 && (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>
                  No leads found matching your criteria.
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'kanban' && (
          <KanbanBoard
            leads={leads}
            onUpdateStatus={handleUpdateStatus}
            onEdit={openEdit}
            onDelete={handleDeleteLead}
          />
        )}

        {activeTab === 'action-center' && (
          <ActionCenter
            leads={leads}
            onUpdateStatus={handleUpdateStatus}
            onEdit={openEdit}
            onAddLead={() => { setLeadToEdit(null); setIsFormOpen(true); }}
          />
        )}
      </main>

      <LeadForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setLeadToEdit(null); }}
        onSubmit={leadToEdit ? handleUpdateLead : handleCreateLead}
        leadToEdit={leadToEdit}
      />
    </div>
  );
}

export default App;
