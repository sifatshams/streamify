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

// accept friend request
export const acceptFriendRequest = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    // get authenticated user and request id
    const currentUserId = req.user?._id;
    const { id: requestId } = req.params;

    if (!currentUserId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    // validate request id
    if (!mongoose.isObjectIdOrHexString(requestId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid friend request ID',
      });
    }

    // find friend request
    const friendRequest = await FriendRequest.findById(requestId);

    if (!friendRequest) {
      return res.status(404).json({
        success: false,
        message: 'Friend request not found',
      });
    }

    // verify request recipient
    if (friendRequest.recipient.toString() !== currentUserId.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to accept this request',
      });
    }

    // check request status
    if (friendRequest.status !== 'pending') {
      return res.status(409).json({
        success: false,
        message: 'This friend request has already been processed',
      });
    }

    // start database transaction
    await session.withTransaction(async () => {
      // accept only a pending request
      const acceptedRequest = await FriendRequest.findOneAndUpdate(
        {
          _id: requestId,
          recipient: currentUserId,
          status: 'pending',
        },
        {
          $set: { status: 'accepted' },
        },
        {
          new: true,
          runValidators: true,
          session,
        },
      );

      if (!acceptedRequest) {
        const error = new Error('Friend request has already been processed');
        error.code = 'REQUEST_ALREADY_PROCESSED';
        throw error;
      }

      // add sender to recipient's friends
      const recipientUpdate = await User.updateOne(
        { _id: acceptedRequest.recipient },
        {
          $addToSet: { friends: acceptedRequest.sender },
        },
        { session },
      );

      // add recipient to sender's friends
      const senderUpdate = await User.updateOne(
        { _id: acceptedRequest.sender },
        {
          $addToSet: { friends: acceptedRequest.recipient },
        },
        { session },
      );

      // verify both users exist
      if (
        recipientUpdate.matchedCount !== 1 ||
        senderUpdate.matchedCount !== 1
      ) {
        const error = new Error('One or both users could not be found');
        error.code = 'USER_NOT_FOUND';
        throw error;
      }
    });

    // success response
    return res.status(200).json({
      success: true,
      message: 'Friend request accepted successfully',
    });
  } catch (error) {
    if (error.code === 'REQUEST_ALREADY_PROCESSED') {
      return res.status(409).json({
        success: false,
        message: error.message,
      });
    }

    if (error.code === 'USER_NOT_FOUND') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error('Error in acceptFriendRequest:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  } finally {
    await session.endSession();
  }
};

// get friend request
export const getFriendRequest = async (req, res) => {
  try {
    const userId = req.user._id;

    const [incomingRequests, acceptedRequests] = await Promise.all([
      // get pending incoming requests
      FriendRequest.find({
        recipient: userId,
        status: 'pending',
      })
        .populate(
          'sender',
          'fullName profilePicture nativeLanguage learningLanguage',
        )
        .sort({ createdAt: -1 })
        .lean(),

      // get requests sent by me that were accepted
      FriendRequest.find({
        sender: userId,
        status: 'accepted',
      })
        .populate(
          'recipient',
          'fullName profilePicture nativeLanguage learningLanguage',
        )
        .sort({ updatedAt: -1 })
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      incomingRequests,
      acceptedRequests,
    });
  } catch (error) {
    console.error('Error fetching friend requests:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};

// get outgoing friend request
export const getOutgoingFriendReqs = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    // pagination
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const skip = (page - 1) * limit;

    // get outgoing pending requests and total count
    const [outgoingRequests, totalRequests] = await Promise.all([
      FriendRequest.find({
        sender: userId,
        status: 'pending',
      })
        .populate(
          'recipient',
          'fullName profilePicture nativeLanguage learningLanguage',
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      FriendRequest.countDocuments({
        sender: userId,
        status: 'pending',
      }),
    ]);

    return res.status(200).json({
      success: true,
      outgoingRequests,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalRequests / limit),
        totalRequests,
        hasNextPage: page * limit < totalRequests,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching outgoing friend requests:', error);

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
    });
  }
};
