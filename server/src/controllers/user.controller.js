import mongoose from 'mongoose';
import FriendRequest from '../models/FriendRequest.model.js';
import User from '../models/User.model.js';

const FRIEND_FIELDS = 'fullName profilePicture nativeLanguage learningLanguage';

// get recommended users
export const getRecommendedUsers = async (req, res) => {
  try {
    // get authenticated user
    const currentUserId = req.user?._id;

    if (!currentUserId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // get current user's friends
    const currentUser = await User.findById(currentUserId)
      .select('friends')
      .lean();

    if (!currentUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // exclude current user and existing friends
    const excludedUserIds = [currentUserId, ...(currentUser.friends || [])];

    // find recommended users
    const recommendedUsers = await User.find({
      _id: { $nin: excludedUserIds },
      isOnboarded: true,
    })
      .select(FRIEND_FIELDS)
      .sort({ createdAt: -1 })
      .lean();

    // success response
    return res.status(200).json(recommendedUsers);
  } catch (error) {
    console.error('Error in getRecommendedUsers:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// get current user's friends
export const getMyFriends = async (req, res) => {
  try {
    // get authenticated user id
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // find user and populate friends
    const user = await User.findById(userId)
      .select('friends')
      .populate({
        path: 'friends',
        select: FRIEND_FIELDS,
      })
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    // success response
    return res.status(200).json(user.friends || []);
  } catch (error) {
    console.error('Error in getMyFriends:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// send friend request
export const sendFriendRequest = async (req, res) => {
  try {
    // get authenticated user and recipient id
    const myId = req.user?._id;
    const { id: recipientId } = req.params;

    if (!myId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // validate recipient id
    if (!mongoose.isObjectIdOrHexString(recipientId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid recipient ID',
      });
    }

    const senderId = myId.toString();

    // prevent sending request to yourself
    if (senderId === recipientId) {
      return res.status(400).json({
        success: false,
        message: "You can't send a friend request to yourself",
      });
    }

    // find recipient
    const recipient = await User.findById(recipientId).select('friends').lean();

    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: 'Recipient not found',
      });
    }

    // check existing friendship
    const alreadyFriends = (recipient.friends || []).some(
      (friendId) => friendId.toString() === senderId,
    );

    if (alreadyFriends) {
      return res.status(409).json({
        success: false,
        message: 'You are already friends with this user',
      });
    }

    // check existing request in both directions
    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: myId, recipient: recipientId },
        { sender: recipientId, recipient: myId },
      ],
    }).lean();

    if (existingRequest) {
      return res.status(409).json({
        success: false,
        message:
          existingRequest.status === 'accepted'
            ? 'You are already friends with this user'
            : 'A friend request already exists between you and this user',
      });
    }

    // create friend request
    const friendRequest = await FriendRequest.create({
      sender: myId,
      recipient: recipientId,
    });

    // success response
    return res.status(201).json({
      success: true,
      message: 'Friend request sent successfully',
      friendRequest,
    });
  } catch (error) {
    // handle duplicate request
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A friend request already exists',
      });
    }

    console.error('Error in sendFriendRequest:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
