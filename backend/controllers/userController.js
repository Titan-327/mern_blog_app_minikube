const User = require('../models/userModel');
const generateToken = require('../utils/generateToken');
const fs = require('fs');
const path = require('path');

/**
 * Helper: Local File Deletion
 * Removes old profile pictures from your laptop folder to save space.
 */
const deleteLocalFile = (fileUrl) => {
  if (!fileUrl || !fileUrl.startsWith('/uploads')) return;
  
  const filename = fileUrl.split('/').pop();
  const fullPath = path.join(__dirname, '..', 'uploads', filename);
  
  if (fs.existsSync(fullPath)) {
    try {
      fs.unlinkSync(fullPath);
    } catch (err) {
      console.error(`Failed to delete profile pic: ${fullPath}`, err);
    }
  }
};

// @desc    Register a new user
// @route   POST /api/users
const registerUser = async (req, res) => {
  console.log("Body received:", req.body);
  console.log("File received:", req.file);

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ 
      message: 'Backend received an empty body. Check your FormData order.' 
    });
  }
  const { name, email, password } = req.body;

  const userExists = await User.findOne({ email });

  if (userExists) {
    return res.status(400).json({ message: 'User already exists' });
  }

  // Handle profile picture if uploaded during registration
  let profilePicData = {
    url: 'https://cdn-icons-png.flaticon.com/512/149/149071.png', // Default placeholder
    public_id: 'default'
  };

  if (req.file) {
    profilePicData = {
      url: `/uploads/${req.file.filename}`,
      public_id: req.file.filename,
    };
  }

  const user = await User.create({
    name,
    email,
    password,
    profilePic: profilePicData,
  });

  if (user) {
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      token: generateToken(user._id),
    });
  } else {
    res.status(400).json({ message: 'Invalid user data' });
  }
};

// @desc    Auth user & get token
// @route   POST /api/users/login
const authUser = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (user && (await user.matchPassword(password))) {
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profilePic: user.profilePic,
      token: generateToken(user._id),
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.name = req.body.name || user.name;
    // Note: Email updates are usually handled separately for security, 
    // but you can add user.email = req.body.email if needed.

    if (req.file) {
      // 1. Delete old profile pic from your laptop folder if it's not the default
      if (user.profilePic?.url && user.profilePic.public_id !== 'default') {
        deleteLocalFile(user.profilePic.url);
      }

      // 2. Set new profile pic data from Multer DiskStorage
      user.profilePic = {
        url: `/uploads/${req.file.filename}`,
        public_id: req.file.filename,
      };
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      profilePic: updatedUser.profilePic,
      token: generateToken(updatedUser._id),
    });

  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({ message: error.message || 'Server Error during profile update' });
  }
};

module.exports = { registerUser, authUser, updateUserProfile };