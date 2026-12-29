import { StreamClient } from '@stream-io/node-sdk';
import 'dotenv/config';

const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

// validate stream credentials
if (!apiKey || !apiSecret) {
  throw new Error('Stream API key or Secret key is missing');
}

// initialize stream client
const streamClient = new StreamClient(apiKey, apiSecret);

// create or update stream user
export const upsertStreamUser = async (userData) => {
  try {
    await streamClient.upsertUsers([userData]);
    return userData;
  } catch (error) {
    console.error('Error upserting Stream user:', error);
    throw error;
  }
};

// generate stream user token
export const generateStreamToken = (userId) => {
  if (typeof userId !== 'string' || !userId.trim()) {
    throw new Error('Valid Stream user ID is required');
  }

  return streamClient.generateUserToken({
    user_id: userId,
  });
};
