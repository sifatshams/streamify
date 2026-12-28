import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import { randomUUID } from 'node:crypto';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const signup = async (req, res) => {
  try {
    // get and normalize user input
    const { email, password, fullName } = req.body || {};

    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : '';

    const normalizedFullName =
      typeof fullName === 'string' ? fullName.trim() : '';

    // validate required fields
    if (!normalizedEmail || !password || !normalizedFullName) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // validate input types
    if (typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid password',
      });
    }

    // validate full name
    if (normalizedFullName.length < 2 || normalizedFullName.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be between 2 and 50 characters',
      });
    }

    // validate email
    if (normalizedEmail.length > 254 || !EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email format',
      });
    }

    // validate password
    if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password must be 8-72 characters',
      });
    }

    // validate jwt configuration
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET is not configured');
    }

    // check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    // generate default avatar
    const avatarSeed = randomUUID();

    const profilePicture = `https://api.dicebear.com/10.x/lorelei/svg?seed=${avatarSeed}`;

    // create new user
    const newUser = await User.create({
      fullName: normalizedFullName,
      email: normalizedEmail,
      password,
      profilePicture,
    });

    // generate jwt token
    const token = jwt.sign(
      { userId: newUser._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    );

    // set authentication cookie
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.COOKIE_SAME_SITE || 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // return safe user data
    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        profilePicture: newUser.profilePicture,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    // handle duplicate email
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Email already exists',
      });
    }

    console.error('Signup error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const login = async (req, res) => {
  try {
    res.send('Login Route');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res.send('Logout Route');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default {
  signup,
  login,
  logout,
};
