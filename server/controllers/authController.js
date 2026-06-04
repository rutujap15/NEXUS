import User from '../models/User.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

const cookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000
});

const sendToken = (user, statusCode, res, message) => {
  const token = user.getSignedJwtToken();
  const safeUser = user.toObject();
  delete safeUser.password;

  res.cookie('token', token, cookieOptions());
  return successResponse(res, statusCode, { user: safeUser }, message);
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const user = await User.create({
      name,
      email,
      password,
      role: 'member'
    });

    return sendToken(user, 201, res, 'Registration successful');
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 401, 'Invalid email or password');
    }

    return sendToken(user, 200, res, 'Login successful');
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.cookie('token', '', {
    ...cookieOptions(),
    maxAge: 0
  });

  return successResponse(res, 200, null, 'Logout successful');
};

export const me = async (req, res) => {
  return successResponse(res, 200, { user: req.user }, 'Current user');
};
