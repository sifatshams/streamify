import cookieParser from 'cookie-parser';
import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import connectDB from './lib/db.js';
import authRouter from './routes/auth.route.js';
import userRouter from './routes/user.route.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.get('/', (req, res) => {
  res.send('Server is running...');
});

// api endpoints
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);

// database connect first then start the server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server is running on port:${PORT}`);
  });
});
