const express = require('express');
const { Attendance, Member } = require('../models/models');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// POST /api/attendance/checkin  — body: { memberId } or { phone }
router.post('/checkin', async (req, res) => {
  const { memberId, phone } = req.body;
  let member;
  if (memberId) member = await Member.findById(memberId);
  else if (phone) member = await Member.findOne({ phone });
  if (!member) return res.status(404).json({ error: 'Member not found.' });

  const entry = await Attendance.create({ member: member._id });
  res.status(201).json(entry);
});

// GET /api/attendance/today
router.get('/today', async (req, res) => {
  const start = new Date(); start.setHours(0, 0, 0, 0);
  const end = new Date(); end.setHours(23, 59, 59, 999);
  const entries = await Attendance.find({ checkInTime: { $gte: start, $lte: end } })
    .populate('member', 'name phone')
    .sort({ checkInTime: -1 });
  res.json(entries);
});

// GET /api/attendance/member/:id  — a single member's history
router.get('/member/:id', async (req, res) => {
  const entries = await Attendance.find({ member: req.params.id }).sort({ checkInTime: -1 }).limit(50);
  res.json(entries);
});

module.exports = router;
