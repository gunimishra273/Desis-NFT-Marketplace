const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');

// 1. REGISTER: Create User + Wallet
const register = async (req, res) => {
  const { username, email, password } = req.body;

  try {
    // Check if user or email already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }]
      }
    });

    if (existingUser) {
      return res.status(400).json({ 
        message: existingUser.email === email ? "Email already registered" : "Username taken" 
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Atomic Transaction: User cannot exist without a Wallet
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          username,
          email,
          hashed_password: hashedPassword,
        },
      });

      await tx.wallet.create({
        data: {
          user_id: user.user_id,
          balance: 50000, // Starting MVP balance
        },
      });

      return user;
    });

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Registration failed", error: error.message });
  }
};

// 2. LOGIN: Verify + Set HTTP-Only Cookie
const login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user || !(await bcrypt.compare(password, user.hashed_password))) {
      return res.status(401).json({ message: "Invalid username or password" });
    }

    // Sign token with user_id (hidden from frontend)
    const token = jwt.sign({ id: user.user_id }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    // Set HTTP-Only Cookie
    res.cookie('token', token, {
        httpOnly: true,
        // Must be true for cross-site cookies to work
        secure: true, 
        // 'none' allows Vercel to send the cookie to Render
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax', 
        maxAge: 7 * 24 * 60 * 60 * 1000, 
    });

    res.json({ 
      message: "Login successful",
      user: { username: user.username, email: user.email } 
    });
  } catch (error) {
    res.status(500).json({ message: "Login failed", error: error.message });
  }
};

// 3. GET USER: Fetch Profile + Wallet (Used by Dashboard)
const getMe = async (req, res) => {
  try {
    // req.user.id is populated by the authMiddleware from the cookie
    const user = await prisma.user.findUnique({
      where: { user_id: req.user.id },
      select: {
        username: true,
        email: true,
        joined_at: true,
        display_name: true,
        description: true,
        website: true,
        wallet: {
          select: {
            balance: true
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch user data", error: error.message });
  }
};

// 4. LOGOUT: Clear Cookie
const logout = (req, res) => {
  res.clearCookie('token');
  res.json({ message: "Logged out successfully" });
};

/**
 * PUT /api/auth/me
 * Update user profile (display_name, description, website)
 */
const updateProfile = async (req, res) => {
  try {

    const userId = req.user.id;
    const { display_name, description, website } = req.body;

    const updatedUser = await prisma.user.update({
      where: { user_id: userId },
      data: {
        display_name: display_name || null,
        description: description || null,
        website: website || null
      },
      select: {
        username: true,
        email: true,
        display_name: true,
        description: true,
        website: true,
        joined_at: true,
        wallet: {
          select: { balance: true }
        }
      }
    });

    res.json({
      message: "Profile updated successfully",
      user: updatedUser
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to update profile",
      error: error.message
    });

  }
};

module.exports = {
  register,
  login,
  getMe,
  logout,
  updateProfile
};