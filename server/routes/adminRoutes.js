const express = require('express');
const adminController = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));
router.get('/dashboard', adminController.getAdminDashboard);
router.get('/analytics', adminController.getAdminAnalytics);
router.get('/users', adminController.getAdminUsers);
router.put('/users/:id/status', adminController.updateUserAdminStatus);
router.put('/reports/:userId/:reportId', adminController.resolveUserReport);
router.put('/reviews/:id/moderate', adminController.moderateReview);
router.delete('/reviews/:id', adminController.deleteReview);

module.exports = router;
