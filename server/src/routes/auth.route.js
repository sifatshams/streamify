import express from 'express';

const authRouter = express.Router();

authRouter.get('/signup', (req, res) => {
  res.send('Signup Route');
});

authRouter.get('/login', (req, res) => {
  res.send('Login Route');
});

authRouter.get('/logout', (req, res) => {
  res.send('Logout Route');
});

export default authRouter;
