import { generateStreamToken } from '../lib/stream.js';

export const getStreamToken = async (req, res) => {
  try {
    const userId = req.user?._id?.toString();

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    // generate stream user token
    const token = generateStreamToken(userId);

    return res.status(200).json({
      success: true,
      token,
    });
  } catch (error) {
    console.error('Error generating Stream token:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to generate Stream token',
    });
  }
};
