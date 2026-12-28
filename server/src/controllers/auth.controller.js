export const signup = async (req, res) => {
  try {
    res.send('Signup Route');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    res.send('Login Route');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    res.send('Logout Route');
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export default {
  signup,
  login,
  logout,
};
