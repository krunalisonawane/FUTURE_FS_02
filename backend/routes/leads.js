const express = require('express');
const router = express.Router();
const multer = require('multer');
const XLSX = require('xlsx');
const { Parser } = require('json2csv');

// Configure Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Helper to get Lead model if MongoDB is connected
const getLeadModel = () => {
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection.readyState === 1) {
      return require('../models/Lead.js');
    }
  } catch (e) {}
  return null;
};

// ---- In-memory store (fallback) ----
let inMemoryLeads = [];
let nextId = 1;
const makeId = () => String(nextId++);
const makeCallLogId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const makeStatusHistoryId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const sortCallLogsDesc = (callLogs = []) => [...callLogs].sort((a, b) => new Date(b.date) - new Date(a.date));
const sortStatusHistoryDesc = (history = []) => [...history].sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt));
const sortNotesDesc = (notes = []) => [...notes].reverse();

const formatDisplayDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const setSheetLayout = (worksheet, columns) => {
  worksheet['!cols'] = columns.map((wch) => ({ wch }));
  if (worksheet['!ref']) {
    worksheet['!autofilter'] = { ref: worksheet['!ref'] };
    worksheet['!freeze'] = { xSplit: 0, ySplit: 1 };
  }
};

const sanitizeLeadPayload = (payload) => {
  const cleanPayload = { ...payload };

  if (cleanPayload.followUpDate === '') {
    delete cleanPayload.followUpDate;
  }

  if (cleanPayload.budget === '') {
    delete cleanPayload.budget;
  }

  return cleanPayload;
};

const flattenLeadForExport = (lead) => {
  const sortedCallLogs = sortCallLogsDesc(lead.callLogs || []);
  const latestNote = lead.notes && lead.notes.length > 0 ? lead.notes[lead.notes.length - 1] : '';
  const lastCall = sortedCallLogs[0];

  return {
    leadId: String(lead._id || ''),
    name: lead.name || '',
    phone: lead.phone || '',
    email: lead.email || '',
    propertyInterest: lead.propertyInterest || '',
    budget: lead.budget ?? '',
    leadSource: lead.leadSource || '',
    priority: lead.priority || '',
    status: lead.status || '',
    followUpDate: formatDisplayDate(lead.followUpDate),
    createdAt: formatDisplayDate(lead.createdAt),
    latestNote,
    totalCallCount: sortedCallLogs.length,
    lastCallDate: formatDisplayDate(lastCall?.date),
    notesCount: (lead.notes || []).length,
    statusChangeCount: (lead.statusHistory || []).length,
  };
};

const buildNotesExportRows = (leads) => leads.flatMap((lead) => {
  const notes = sortNotesDesc(lead.notes || []);
  if (notes.length === 0) {
    return [{
      leadId: String(lead._id || ''),
      leadName: lead.name || '',
      phone: lead.phone || '',
      noteOrder: '',
      note: 'No notes',
    }];
  }

  return notes.map((note, index) => ({
    leadId: String(lead._id || ''),
    leadName: lead.name || '',
    phone: lead.phone || '',
    noteOrder: index + 1,
    note,
  }));
});

const buildCallLogsExportRows = (leads) => leads.flatMap((lead) => {
  const callLogs = sortCallLogsDesc(lead.callLogs || []);
  if (callLogs.length === 0) {
    return [{
      leadId: String(lead._id || ''),
      leadName: lead.name || '',
      phone: lead.phone || '',
      callDate: '',
      durationMinutes: '',
      callNotes: 'No calls logged',
    }];
  }

  return callLogs.map((log) => ({
    leadId: String(lead._id || ''),
    leadName: lead.name || '',
    phone: lead.phone || '',
    callDate: formatDisplayDate(log.date),
    durationMinutes: log.duration,
    callNotes: log.notes,
  }));
});

const buildStatusHistoryExportRows = (leads) => leads.flatMap((lead) => {
  const statusHistory = sortStatusHistoryDesc(lead.statusHistory || []);
  if (statusHistory.length === 0) {
    return [{
      leadId: String(lead._id || ''),
      leadName: lead.name || '',
      phone: lead.phone || '',
      status: lead.status || '',
      changedAt: '',
    }];
  }

  return statusHistory.map((entry) => ({
    leadId: String(lead._id || ''),
    leadName: lead.name || '',
    phone: lead.phone || '',
    status: entry.status,
    changedAt: formatDisplayDate(entry.changedAt),
  }));
});

const applyExportFilters = (leads, query) => leads.filter((lead) => {
  const matchesSearch = !query.search || [lead.name, lead.propertyInterest, lead.email, lead.phone]
    .filter(Boolean)
    .some((value) => value.toLowerCase().includes(query.search.toLowerCase()));
  const matchesStatus = !query.status || query.status === 'All Status' || lead.status === query.status;
  const matchesPriority = !query.priority || query.priority === 'All Priority' || lead.priority === query.priority;
  return matchesSearch && matchesStatus && matchesPriority;
});

// Get all leads
router.get('/', async (req, res) => {
  const Lead = getLeadModel();
  if (Lead) {
    try {
      const leads = await Lead.find().sort({ createdAt: -1 });
      return res.json(leads);
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }
  res.json([...inMemoryLeads].reverse());
});

// Export leads as Excel or CSV
router.get('/export', async (req, res) => {
  const format = String(req.query.format || 'xlsx').toLowerCase();
  if (!['xlsx', 'csv'].includes(format)) {
    return res.status(400).json({ message: 'format must be xlsx or csv' });
  }

  const Lead = getLeadModel();
  try {
    const leads = Lead
      ? await Lead.find().sort({ createdAt: -1 }).lean()
      : [...inMemoryLeads].reverse();

    const filteredLeads = applyExportFilters(leads, req.query);
    const exportRows = filteredLeads.map(flattenLeadForExport);
    const dateStamp = new Date().toISOString().slice(0, 10);

    if (format === 'csv') {
      const parser = new Parser({
        fields: [
          'leadId',
          'name',
          'phone',
          'email',
          'propertyInterest',
          'budget',
          'leadSource',
          'priority',
          'status',
          'followUpDate',
          'createdAt',
          'latestNote',
          'totalCallCount',
          'lastCallDate',
          'notesCount',
          'statusChangeCount',
        ],
      });
      const csv = parser.parse(exportRows);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="leads_export_${dateStamp}.csv"`);
      return res.send(csv);
    }

    const workbook = XLSX.utils.book_new();

    const overviewRows = exportRows.map((row) => ({
      'Lead ID': row.leadId,
      'Lead Name': row.name,
      Phone: row.phone,
      Email: row.email,
      Property: row.propertyInterest,
      Budget: row.budget,
      Source: row.leadSource,
      Priority: row.priority,
      Status: row.status,
      'Follow-up Date': row.followUpDate,
      'Created At': row.createdAt,
      'Latest Note': row.latestNote,
      'Total Calls': row.totalCallCount,
      'Last Call Date': row.lastCallDate,
      'Notes Count': row.notesCount,
      'Status Changes': row.statusChangeCount,
    }));
    const notesRows = buildNotesExportRows(filteredLeads).map((row) => ({
      'Lead ID': row.leadId,
      'Lead Name': row.leadName,
      Phone: row.phone,
      'Note #': row.noteOrder,
      Note: row.note,
    }));
    const callLogRows = buildCallLogsExportRows(filteredLeads).map((row) => ({
      'Lead ID': row.leadId,
      'Lead Name': row.leadName,
      Phone: row.phone,
      'Call Date': row.callDate,
      'Duration (min)': row.durationMinutes,
      'Call Notes': row.callNotes,
    }));
    const statusHistoryRows = buildStatusHistoryExportRows(filteredLeads).map((row) => ({
      'Lead ID': row.leadId,
      'Lead Name': row.leadName,
      Phone: row.phone,
      Status: row.status,
      'Changed At': row.changedAt,
    }));

    const overviewSheet = XLSX.utils.json_to_sheet(overviewRows);
    const notesSheet = XLSX.utils.json_to_sheet(notesRows);
    const callLogsSheet = XLSX.utils.json_to_sheet(callLogRows);
    const statusSheet = XLSX.utils.json_to_sheet(statusHistoryRows);

    setSheetLayout(overviewSheet, [16, 22, 16, 28, 24, 14, 18, 12, 14, 20, 20, 30, 12, 20, 12, 14]);
    setSheetLayout(notesSheet, [16, 22, 16, 10, 60]);
    setSheetLayout(callLogsSheet, [16, 22, 16, 22, 14, 60]);
    setSheetLayout(statusSheet, [16, 22, 16, 18, 22]);

    XLSX.utils.book_append_sheet(workbook, overviewSheet, 'Lead Overview');
    XLSX.utils.book_append_sheet(workbook, notesSheet, 'Notes History');
    XLSX.utils.book_append_sheet(workbook, callLogsSheet, 'Call History');
    XLSX.utils.book_append_sheet(workbook, statusSheet, 'Status History');
    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="leads_export_${dateStamp}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

// Create a lead with file uploads
router.post('/', upload.fields([
  { name: 'idProof', maxCount: 1 },
  { name: 'propertyImages', maxCount: 10 }
]), async (req, res) => {
  const fileData = {};
  if (req.files) {
    if (req.files.idProof) fileData.idProof = req.files.idProof[0].path;
    if (req.files.propertyImages) fileData.propertyImages = req.files.propertyImages.map(f => f.path);
  }

  const leadData = sanitizeLeadPayload({ ...req.body, ...fileData });
  if (leadData.notes && typeof leadData.notes === 'string') {
    leadData.notes = JSON.parse(leadData.notes);
  }
  const initialStatus = leadData.status || 'New';
  leadData.statusHistory = [{ status: initialStatus, changedAt: new Date() }];

  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = new Lead(leadData);
      const newLead = await lead.save();
      return res.status(201).json(newLead);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  }

  const newLead = {
    _id: makeId(),
    ...leadData,
    notes: leadData.notes || [],
    callLogs: [],
    statusHistory: leadData.statusHistory.map((entry) => ({ _id: makeStatusHistoryId(), ...entry })),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  inMemoryLeads.push(newLead);
  res.status(201).json(newLead);
});

// Update a lead
router.patch('/:id', upload.fields([
  { name: 'idProof', maxCount: 1 },
  { name: 'propertyImages', maxCount: 10 }
]), async (req, res) => {
  const fileData = {};
  if (req.files) {
    if (req.files.idProof) fileData.idProof = req.files.idProof[0].path;
    if (req.files.propertyImages) fileData.propertyImages = req.files.propertyImages.map(f => f.path);
  }

  const updateData = sanitizeLeadPayload({ ...req.body, ...fileData });
  if (updateData.notes && typeof updateData.notes === 'string') {
    updateData.notes = JSON.parse(updateData.notes);
  }

  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });
      if (updateData.status && updateData.status !== lead.status) {
        lead.statusHistory = lead.statusHistory || [];
        lead.statusHistory.push({ status: updateData.status, changedAt: new Date() });
      }
      Object.assign(lead, updateData);
      const updated = await lead.save();
      return res.json(updated);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  }

  const idx = inMemoryLeads.findIndex(l => l._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Lead not found' });
  if (updateData.status && updateData.status !== inMemoryLeads[idx].status) {
    inMemoryLeads[idx].statusHistory = inMemoryLeads[idx].statusHistory || [];
    inMemoryLeads[idx].statusHistory.push({
      _id: makeStatusHistoryId(),
      status: updateData.status,
      changedAt: new Date().toISOString(),
    });
  }
  inMemoryLeads[idx] = { ...inMemoryLeads[idx], ...updateData, updatedAt: new Date().toISOString() };
  res.json(inMemoryLeads[idx]);
});

// Get all call logs for a lead
router.get('/:id/call-logs', async (req, res) => {
  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = await Lead.findById(req.params.id).select('callLogs');
      if (!lead) return res.status(404).json({ message: 'Lead not found' });
      const callLogs = [...(lead.callLogs || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
      return res.json(callLogs);
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }

  const lead = inMemoryLeads.find(l => l._id === req.params.id);
  if (!lead) return res.status(404).json({ message: 'Lead not found' });
  const callLogs = [...(lead.callLogs || [])].sort((a, b) => new Date(b.date) - new Date(a.date));
  res.json(callLogs);
});

// Add call log to a lead
router.post('/:id/call-logs', async (req, res) => {
  const { date, duration, notes } = req.body;

  if (!date || duration === undefined || !notes) {
    return res.status(400).json({ message: 'date, duration, and notes are required' });
  }

  const callLogData = {
    date,
    duration: Number(duration),
    notes,
  };

  if (Number.isNaN(callLogData.duration)) {
    return res.status(400).json({ message: 'duration must be a number' });
  }

  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });
      lead.callLogs = lead.callLogs || [];
      lead.callLogs.push(callLogData);
      await lead.save();
      const newCallLog = lead.callLogs[lead.callLogs.length - 1];
      return res.status(201).json(newCallLog);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  }

  const idx = inMemoryLeads.findIndex(l => l._id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'Lead not found' });

  const newCallLog = { _id: makeCallLogId(), ...callLogData };
  inMemoryLeads[idx].callLogs = inMemoryLeads[idx].callLogs || [];
  inMemoryLeads[idx].callLogs.push(newCallLog);
  inMemoryLeads[idx].updatedAt = new Date().toISOString();
  res.status(201).json(newCallLog);
});

// Update a call log
router.patch('/:id/call-logs/:callLogId', async (req, res) => {
  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });

      const callLog = lead.callLogs.id(req.params.callLogId);
      if (!callLog) return res.status(404).json({ message: 'Call log not found' });

      if (req.body.date) callLog.date = req.body.date;
      if (req.body.duration !== undefined) callLog.duration = Number(req.body.duration);
      if (req.body.notes !== undefined) callLog.notes = req.body.notes;

      await lead.save();
      return res.json(callLog);
    } catch (err) {
      return res.status(400).json({ message: err.message });
    }
  }

  const lead = inMemoryLeads.find(l => l._id === req.params.id);
  if (!lead) return res.status(404).json({ message: 'Lead not found' });

  const callLogIndex = (lead.callLogs || []).findIndex(log => log._id === req.params.callLogId);
  if (callLogIndex === -1) return res.status(404).json({ message: 'Call log not found' });

  lead.callLogs[callLogIndex] = {
    ...lead.callLogs[callLogIndex],
    ...req.body,
    duration: req.body.duration !== undefined ? Number(req.body.duration) : lead.callLogs[callLogIndex].duration,
  };
  lead.updatedAt = new Date().toISOString();
  res.json(lead.callLogs[callLogIndex]);
});

// Delete a call log
router.delete('/:id/call-logs/:callLogId', async (req, res) => {
  const Lead = getLeadModel();
  if (Lead) {
    try {
      const lead = await Lead.findById(req.params.id);
      if (!lead) return res.status(404).json({ message: 'Lead not found' });

      const callLog = lead.callLogs.id(req.params.callLogId);
      if (!callLog) return res.status(404).json({ message: 'Call log not found' });

      callLog.deleteOne();
      await lead.save();
      return res.json({ message: 'Call log deleted' });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }

  const lead = inMemoryLeads.find(l => l._id === req.params.id);
  if (!lead) return res.status(404).json({ message: 'Lead not found' });

  const before = (lead.callLogs || []).length;
  lead.callLogs = (lead.callLogs || []).filter(log => log._id !== req.params.callLogId);
  if (lead.callLogs.length === before) return res.status(404).json({ message: 'Call log not found' });
  lead.updatedAt = new Date().toISOString();
  res.json({ message: 'Call log deleted' });
});

// Delete a lead
router.delete('/:id', async (req, res) => {
  const Lead = getLeadModel();
  if (Lead) {
    try {
      const result = await Lead.findByIdAndDelete(req.params.id);
      if (!result) return res.status(404).json({ message: 'Lead not found' });
      return res.json({ message: 'Lead deleted' });
    } catch (err) {
      return res.status(500).json({ message: err.message });
    }
  }

  const before = inMemoryLeads.length;
  inMemoryLeads = inMemoryLeads.filter(l => l._id !== req.params.id);
  if (inMemoryLeads.length === before) return res.status(404).json({ message: 'Lead not found' });
  res.json({ message: 'Lead deleted' });
});

module.exports = router;
