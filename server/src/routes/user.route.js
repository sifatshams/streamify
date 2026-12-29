import express from 'express';
import {
  acceptFriendRequest,
  getFriendRequest,
  getMyFriends,
  getOutgoingFriendRequest,
  getRecommendedUsers,
  sendFriendRequest,
} from '../controllers/user.controller.js';
import { protectedRoute } from '../middlewares/auth.middleware.js';

const userRouter = express.Router();

// apply auth middleware to all routes
userRouter.use(protectedRoute);

// user routes
userRouter.get('/', getRecommendedUsers);
userRouter.get('/friends', getMyFriends);

userRouter.post('/friend-request/:id', sendFriendRequest);
userRouter.put('/friend-request/:id/accept', acceptFriendRequest);

userRouter.get('/friend-requests', getFriendRequest);
userRouter.get('/outgoing-friend-requests', getOutgoingFriendRequest);

export default userRouter;
