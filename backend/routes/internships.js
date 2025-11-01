const express = require('express');
const router = express.Router();
const Internship = require('../models/Internship');

// Sinh viên gửi thông tin công ty thực tập
router.post('/', async (req, res) => {
    try {
        const id = await Internship.create(req.body);
        res.json({ success: true, internship_id: id });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Giảng viên xem danh sách
router.get('/', async (req, res) => {
    try {
        const internships = await Internship.getAll();
        res.json(internships);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Database error' });
    }
});

// Giảng viên phê duyệt
router.put('/:id/approve', async (req, res) => {
    const { id } = req.params;
    const { teacher_id } = req.body;
    try {
        await Internship.approve(id, teacher_id);
        res.json({ success: true, message: 'Đã phê duyệt' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

// Giảng viên từ chối
router.put('/:id/reject', async (req, res) => {
    const { id } = req.params;
    const { teacher_id } = req.body;
    try {
        await Internship.reject(id, teacher_id);
        res.json({ success: true, message: 'Đã từ chối' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Database error' });
    }
});

router.get('/admin/statistics', async (req, res) => {
    try {
        const status = await Internship.getStatistics();
        res.json(status);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Database error' });
    }
});


module.exports = router;
