const express = require('express');
const router = express.Router();
const { 
  registerUser, 
  authUser, 
  updateUserProfile 
} = require('../controllers/userController');
const upload = require('../middleware/uploadMiddleware');
const { protect } = require('../middleware/authMiddleware');

// Public routes
router.post('/', upload.single('image'), registerUser);
router.post('/login', authUser);

// Protected routes
// Note: Ensure the frontend sends the file with the field name 'image'
router.put('/profile', protect, upload.single('image'), updateUserProfile);

module.exports = router;