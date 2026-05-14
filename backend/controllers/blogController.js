const Blog = require('../models/blogModel');
const fs = require('fs');
const path = require('path');

/**
 * Helper: Local File Deletion
 * This ensures that when a blog is deleted or an image is replaced,
 * the old file is removed from your 'blog-uploads' folder on your laptop.
 */
const deleteLocalFile = (fileUrl) => {
  if (!fileUrl) return;
  
  // Extract filename from the URL (e.g., /uploads/123.jpg -> 123.jpg)
  const filename = fileUrl.split('/').pop();
  
  // Navigate from controllers/ to the root uploads/ folder
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error(`Failed to delete file from laptop storage: ${fullPath}`, err);
    }
  }
};

/**
 * @desc    Create a new blog
 * @route   POST /api/blogs
 */
const createBlog = async (req, res) => {
  try {
    const { title, content, isPublic } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: 'Please provide a title and content.' });
    }

    let blogImageData = {};
    if (req.file) {
      // req.file.filename comes from our new Multer DiskStorage middleware
      blogImageData = {
        url: `/uploads/${req.file.filename}`, 
        public_id: req.file.filename, // Storing filename as ID for easier reference
      };
    }

    const blog = await Blog.create({
      user: req.user._id,
      title,
      content,
      isPublic: isPublic === 'true' || isPublic === true,
      blogImage: blogImageData,
    });

    const populatedBlog = await blog.populate('user', 'name profilePic');
    res.status(201).json(populatedBlog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Get all public blogs
 * @route   GET /api/blogs
 */
const getBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ isPublic: true })
      .populate('user', 'name profilePic')
      .sort({ createdAt: -1 })
      .lean(); 
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stories.' });
  }
};

/**
 * @desc    Get current user's blogs (Dashboard)
 * @route   GET /api/blogs/myblogs
 */
const getMyBlogs = async (req, res) => {
  try {
    const blogs = await Blog.find({ user: req.user._id })
      .populate('user', 'name profilePic')
      .sort({ createdAt: -1 })
      .lean();
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch your library.' });
  }
};

/**
 * @desc    Update a blog
 * @route   PUT /api/blogs/:id
 */
const updateBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ message: 'Story not found.' });

    if (blog.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized.' });
    }

    blog.title = req.body.title || blog.title;
    blog.content = req.body.content || blog.content;
    blog.isPublic = req.body.isPublic !== undefined 
      ? (req.body.isPublic === 'true' || req.body.isPublic === true) 
      : blog.isPublic;

    if (req.file) {
      // Remove old image from the laptop folder first
      if (blog.blogImage?.url) {
        deleteLocalFile(blog.blogImage.url);
      }
      
      blog.blogImage = { 
        url: `/uploads/${req.file.filename}`, 
        public_id: req.file.filename 
      };
    }

    const updatedBlog = await blog.save();
    const populatedUpdate = await updatedBlog.populate('user', 'name profilePic');
    res.json(populatedUpdate);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc    Delete a blog
 * @route   DELETE /api/blogs/:id
 */
const deleteBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);

    if (!blog) return res.status(404).json({ message: 'Story not found.' });
    
    if (blog.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized.' });
    }

    // Clean up laptop folder by deleting the associated image
    if (blog.blogImage?.url) {
      deleteLocalFile(blog.blogImage.url);
    }

    await blog.deleteOne();
    res.json({ message: 'Story permanently removed.' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete story.' });
  }
};

/**
 * @desc    Like / Unlike a blog
 */
const likeBlog = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Story not found.' });

    const alreadyLiked = blog.likes.includes(req.user._id);

    if (alreadyLiked) {
      blog.likes = blog.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      blog.likes.push(req.user._id);
    }

    await blog.save();
    res.json(blog.likes);
  } catch (error) {
    res.status(500).json({ message: 'Interaction failed.' });
  }
};

/**
 * @desc    Add a comment
 */
const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Comment cannot be empty.' });

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Story not found.' });

    const comment = {
      user: req.user._id,
      name: req.user.name,
      text,
    };

    blog.comments.push(comment);
    await blog.save();
    
    const updatedBlog = await Blog.findById(req.params.id).populate('comments.user', 'name profilePic');
    res.status(201).json(updatedBlog.comments);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add comment.' });
  }
};

/**
 * @desc    Get single blog details
 */
const getBlogById = async (req, res) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('user', 'name profilePic')
      .populate('comments.user', 'name profilePic');

    if (!blog) return res.status(404).json({ message: 'Story not found.' });
    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: 'Failed to retrieve story.' });
  }
};

module.exports = {
  createBlog,
  getBlogs,
  updateBlog,
  deleteBlog,
  likeBlog,
  addComment,
  getBlogById,
  getMyBlogs
};