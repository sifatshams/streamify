import express from 'express';
import {
  getProfile,
  login,
  logout,
  onboard,
  signup,
} from '../controllers/auth.controller.js';
import { protectedRoute } from '../middlewares/auth.middleware.js';

const authRouter = express.Router();

// auth routes
authRouter.post('/signup', signup);
authRouter.post('/login', login);
authRouter.post('/logout', logout);

authRouter.post('/onboarding', protectedRoute, onboard);

// check if user is logged in
authRouter.get('/profile', protectedRoute, getProfile);

export default authRouter;
