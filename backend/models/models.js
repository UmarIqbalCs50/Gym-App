const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true });

const MemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  plan: { type: String, enum: ['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly'], required: true },
  planPrice: { type: Number, default: 0 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  amountPaid: { type: Number, default: 0 },
  notes: { type: String, default: '' },
}, { timestamps: true });

const AttendanceSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  checkInTime: { type: Date, default: Date.now },
}, { timestamps: true });

const PaymentSchema = new mongoose.Schema({
  member: { type: mongoose.Schema.Types.ObjectId, ref: 'Member', required: true },
  amount: { type: Number, required: true },
  paidOn: { type: Date, default: Date.now },
  note: { type: String, default: '' },
}, { timestamps: true });

module.exports = {
  Admin: mongoose.model('Admin', AdminSchema),
  Member: mongoose.model('Member', MemberSchema),
  Attendance: mongoose.model('Attendance', AttendanceSchema),
  Payment: mongoose.model('Payment', PaymentSchema),
};
