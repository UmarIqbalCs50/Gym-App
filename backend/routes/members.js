const express = require('express');
const { Member, Payment } = require('../models/models');
const requireAuth = require('../middleware/auth');

const router = express.Router();
router.use(requireAuth);

const PLAN_DAYS = { Monthly: 30, Quarterly: 90, 'Half-Yearly': 182, Yearly: 365 };

// GET /api/members  — list all, newest first
router.get('/', async (req, res) => {
  const members = await Member.find().sort({ endDate: 1 });
  res.json(members);
});

// POST /api/members  — add a new member
router.post('/', async (req, res) => {
  try {
    const { name, phone, gender, plan, planPrice, startDate, amountPaid, notes } = req.body;
    const start = startDate ? new Date(startDate) : new Date();
    const endDate = new Date(start);
    endDate.setDate(endDate.getDate() + (PLAN_DAYS[plan] || 30));

    const member = await Member.create({
      name, phone, gender, plan,
      planPrice: Number(planPrice) || 0,
      startDate: start,
      endDate,
      amountPaid: Number(amountPaid) || 0,
      notes: notes || '',
    });

    if (member.amountPaid > 0) {
      await Payment.create({ member: member._id, amount: member.amountPaid });
    }
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /api/members/:id  — edit a member
router.put('/:id', async (req, res) => {
  try {
    const { name, phone, gender, plan, planPrice, startDate, amountPaid, notes } = req.body;
    const start = startDate ? new Date(startDate) : undefined;
    const update = { name, phone, gender, plan, planPrice, amountPaid, notes };
    if (start) {
      update.startDate = start;
      const endDate = new Date(start);
      endDate.setDate(endDate.getDate() + (PLAN_DAYS[plan] || 30));
      update.endDate = endDate;
    }
    const member = await Member.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!member) return res.status(404).json({ error: 'Member not found.' });
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/members/:id  — remove a member
router.delete('/:id', async (req, res) => {
  const member = await Member.findByIdAndDelete(req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found.' });
  res.json({ success: true });
});

// POST /api/members/:id/renew  — extend plan + log payment
router.post('/:id/renew', async (req, res) => {
  const { amount } = req.body;
  const member = await Member.findById(req.params.id);
  if (!member) return res.status(404).json({ error: 'Member not found.' });

  const base = member.endDate > new Date() ? new Date(member.endDate) : new Date();
  base.setDate(base.getDate() + (PLAN_DAYS[member.plan] || 30));
  member.endDate = base;
  member.amountPaid = Number(amount) || 0;
  await member.save();

  await Payment.create({ member: member._id, amount: Number(amount) || 0 });
  res.json(member);
});

module.exports = router;
