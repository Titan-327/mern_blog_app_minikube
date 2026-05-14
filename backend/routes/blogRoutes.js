// backend/routes/blogRoutes.js
const express = require('express');
const router = express.Router();
const { 
  createBlog, 
  getBlogs, 
  updateBlog, 
  deleteBlog, 
  likeBlog, 
  addComment,
  getBlogById,
  getMyBlogs
} = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public route
router.get('/', getBlogs);

// 2. Static Protected Routes (Move /myblogs here!)
router.get('/myblogs', protect, getMyBlogs);

// 3. Dynamic Protected Routes
router.post('/', protect, upload.single('image'), createBlog);
router.put('/:id', protect, upload.single('image'), updateBlog);
router.delete('/:id', protect, deleteBlog);
router.put('/:id/like', protect, likeBlog);
router.post('/:id/comment', protect, addComment);

// 4. Dynamic Public Routes (Must be at the bottom)
router.get('/:id', getBlogById);

module.exports = router;

