const mongoose = require('mongoose');

const callLogSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  duration: { type: Number, required: true },
  notes: { type: String, required: true },
}, { _id: true });

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedAt: { type: Date, required: true, default: Date.now },
}, { _id: true });

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  propertyInterest: { type: String, required: true },
  budget: { type: Number, required: true },
  leadSource: { type: String, required: true },
  priority: { 
    type: String, 
    enum: ['Hot', 'Warm', 'Cold'], 
    default: 'Warm' 
  },
  status: { 
    type: String, 
    enum: ['New', 'Contacted', 'Site Visit', 'Negotiation', 'Closed', 'Lost'], 
    default: 'New' 
  },
  idProof: { type: String },
  propertyImages: [{ type: String }],
  notes: [{ type: String }],
  callLogs: [callLogSchema],
  statusHistory: [statusHistorySchema],
  followUpDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Lead', leadSchema);
