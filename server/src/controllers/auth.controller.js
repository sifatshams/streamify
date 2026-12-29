import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import { upsertStreamUser } from '../lib/stream.js';
import User from '../models/User.model.js';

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

    const profilePicture = `https://api.dicebear.com/10.x/adventurer/svg?seed=${avatarSeed}&backgroundColor=ffffff`;

    // create new user
    const newUser = await User.create({
      fullName: normalizedFullName,
      email: normalizedEmail,
      password,
      profilePicture,
    });

    // create user on stream chat
    try {
      await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullName,
        image: newUser.profilePicture || '',
      });
      console.log(`Stream user created for ${newUser.fullName}`);
    } catch (error) {
      console.log('Error creating Stream user:', error);
    }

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
      user: newUser,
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
    const { email, password } = req.body;

    // validate input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
      });
    }

    // find user
    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // compare password
    const isPasswordCorrect = await user.comparePassword(password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // generate jwt
    const token = jwt.sign(
      { userId: user._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: '7d' },
    );

    // set cookie
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.COOKIE_SAME_SITE || 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    // send response
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        profilePicture: user.profilePicture,
        isOnboarded: user.isOnboarded,
      },
    });
  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const logout = async (req, res) => {
  try {
    // clear jwt cookie
    res.clearCookie('jwt', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.COOKIE_SAME_SITE || 'lax',
      path: '/',
    });

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    console.error('Logout error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const onboard = async (req, res) => {
  try {
    // get authenticated user id
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // get and normalize user input
    const { fullName, bio, nativeLanguage, learningLanguage, location } =
      req.body || {};

    const normalizedData = {
      fullName: typeof fullName === 'string' ? fullName.trim() : '',
      bio: typeof bio === 'string' ? bio.trim() : '',
      nativeLanguage:
        typeof nativeLanguage === 'string' ? nativeLanguage.trim() : '',
      learningLanguage:
        typeof learningLanguage === 'string' ? learningLanguage.trim() : '',
      location: typeof location === 'string' ? location.trim() : '',
    };

    // validate required fields
    const missingFields = [
      !normalizedData.fullName && 'fullName',
      !normalizedData.bio && 'bio',
      !normalizedData.nativeLanguage && 'nativeLanguage',
      !normalizedData.learningLanguage && 'learningLanguage',
      !normalizedData.location && 'location',
    ].filter(Boolean);

    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required',
        missingFields,
      });
    }

    // validate full name
    if (
      normalizedData.fullName.length < 2 ||
      normalizedData.fullName.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: 'Full name must be between 2 and 50 characters',
      });
    }

    // validate bio
    if (normalizedData.bio.length > 300) {
      return res.status(400).json({
        success: false,
        message: 'Bio cannot exceed 300 characters',
      });
    }

    // validate language fields
    if (
      normalizedData.nativeLanguage.length > 50 ||
      normalizedData.learningLanguage.length > 50
    ) {
      return res.status(400).json({
        success: false,
        message: 'Language name cannot exceed 50 characters',
      });
    }

    // validate location
    if (normalizedData.location.length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Location cannot exceed 100 characters',
      });
    }

    // update user profile
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          ...normalizedData,
          isOnboarded: true,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // sync updated user with stream
    try {
      await upsertStreamUser({
        id: updatedUser._id.toString(),
        name: updatedUser.fullName,
        image: updatedUser.profilePicture || '',
      });

      console.log(
        `Stream user updated after onboarding for ${updatedUser.fullName}`,
      );
    } catch (streamError) {
      console.error('Stream user sync error:', streamError);
    }

    // return updated user
    return res.status(200).json({
      success: true,
      message: 'Onboarding completed successfully',
      user: updatedUser,
    });
  } catch (error) {
    console.error('Onboarding error:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

export const getProfile = async (req, res) => {
  const user = req.user;

  return res.status(200).json({
    success: true,
    user,
  });
};
