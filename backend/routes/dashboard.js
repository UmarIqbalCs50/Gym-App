const express = require('express');
const { Member, Payment, Attendance } = require('../models/models');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

// GET /api/dashboard/stats
router.get('/stats', async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const in7days = new Date(now.getTime() + 7 * 86400000);

  const [totalMembers, active, expiringSoon, expired, monthlyRevenuePayments, todayCheckins] = await Promise.all([
    Member.countDocuments(),
    Member.countDocuments({ endDate: { $gte: now } }),
    Member.countDocuments({ endDate: { $gte: now, $lte: in7days } }),
    Member.countDocuments({ endDate: { $lt: now } }),
    Payment.find({ paidOn: { $gte: monthStart } }),
    Attendance.countDocuments({ checkInTime: { $gte: new Date(now.toDateString()) } }),
  ]);

  const monthlyRevenue = monthlyRevenuePayments.reduce((sum, p) => sum + p.amount, 0);

  res.json({
    totalMembers,
    active,
    expiringSoon,
    expired,
    monthlyRevenue,
    todayCheckins,
  });
});

// GET /api/dashboard/revenue?months=6  — revenue per month for a simple chart
router.get('/revenue', async (req, res) => {
  const months = Number(req.query.months) || 6;
  const since = new Date();
  since.setMonth(since.getMonth() - (months - 1));
  since.setDate(1); since.setHours(0, 0, 0, 0);

  const payments = await Payment.find({ paidOn: { $gte: since } });
  const buckets = {};
  payments.forEach(p => {
    const key = p.paidOn.toISOString().slice(0, 7); // YYYY-MM
    buckets[key] = (buckets[key] || 0) + p.amount;
  });
  res.json(buckets);
});

// GET /api/dashboard/peak-hours?days=30
// Aggregates check-in timestamps by hour of day (0-23) to show when the gym is busiest.
router.get('/peak-hours', async (req, res) => {
  const days = Number(req.query.days) || 30;
  const since = new Date(Date.now() - days * 86400000);

  const entries = await Attendance.find({ checkInTime: { $gte: since } }, 'checkInTime');
  const hours = Array(24).fill(0);
  entries.forEach(e => {
    const h = new Date(e.checkInTime).getHours();
    hours[h] += 1;
  });

  const peakHour = hours.indexOf(Math.max(...hours));
  res.json({ hours, peakHour, sampleSize: entries.length, daysCovered: days });
});

module.exports = router;
