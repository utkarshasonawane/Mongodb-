const express = require('express');
const userController = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

const router = express.Router();

router.get('/stats/public', userController.getPublicHomeData);
router.get('/profile', protect, userController.getMyProfile);
router.put('/profile', protect, upload.single('profileImage'), userController.updateMyProfile);
router.post('/upload-avatar', protect, upload.single('image'), userController.uploadAvatar);
router.get('/', optionalAuth, userController.getUsers);
router.get('/:id', userController.getUserById);
router.post('/:id/report', protect, userController.reportUser);

module.exports = router;
