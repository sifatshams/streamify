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
