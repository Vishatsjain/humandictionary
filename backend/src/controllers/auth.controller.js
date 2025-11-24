import User from '../models/User.js';
import { generateToken } from '../utils/jwt.js';
import { successResponse, errorResponse } from '../utils/response.js';

/**
 * Auth Controller
 */

export const register = async (request, reply) => {
  try {
    const { email, password, name } = request.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return reply.status(409).send(
        errorResponse('User already exists', 'USER_EXISTS')
      );
    }

    // Create user
    const user = await User.create({
      email,
      password,
      name,
    });

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    return reply.status(201).send(
      successResponse(
        {
          user,
          token,
        },
        'User registered successfully'
      )
    );
  } catch (error) {
    console.error('Register error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'REGISTRATION_ERROR')
    );
  }
};

export const login = async (request, reply) => {
  try {
    const { email, password } = request.body;

    // Find user with password field
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      return reply.status(401).send(
        errorResponse('Invalid credentials', 'INVALID_CREDENTIALS')
      );
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    
    if (!isMatch) {
      return reply.status(401).send(
        errorResponse('Invalid credentials', 'INVALID_CREDENTIALS')
      );
    }

    // Generate token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    // Remove password from response
    user.password = undefined;

    return reply.send(
      successResponse(
        {
          user,
          token,
        },
        'Login successful'
      )
    );
  } catch (error) {
    console.error('Login error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'LOGIN_ERROR')
    );
  }
};

export const getProfile = async (request, reply) => {
  try {
    const userId = request.user.userId;

    const user = await User.findById(userId);
    
    if (!user) {
      return reply.status(404).send(
        errorResponse('User not found', 'USER_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(user, 'Profile retrieved successfully')
    );
  } catch (error) {
    console.error('Get profile error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'PROFILE_ERROR')
    );
  }
};

export const updateProfile = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const updates = request.body;

    // Don't allow updating sensitive fields directly
    delete updates.password;
    delete updates.email;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!user) {
      return reply.status(404).send(
        errorResponse('User not found', 'USER_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(user, 'Profile updated successfully')
    );
  } catch (error) {
    console.error('Update profile error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'UPDATE_ERROR')
    );
  }
};

export const updateSettings = async (request, reply) => {
  try {
    const userId = request.user.userId;
    const settings = request.body;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { settings } },
      { new: true, runValidators: true }
    );

    if (!user) {
      return reply.status(404).send(
        errorResponse('User not found', 'USER_NOT_FOUND')
      );
    }

    return reply.send(
      successResponse(user.settings, 'Settings updated successfully')
    );
  } catch (error) {
    console.error('Update settings error:', error);
    return reply.status(500).send(
      errorResponse(error.message, 'SETTINGS_ERROR')
    );
  }
};

export default {
  register,
  login,
  getProfile,
  updateProfile,
  updateSettings,
};
