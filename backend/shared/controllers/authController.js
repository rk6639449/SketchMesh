const {
  registerService,
  loginService,
} = require(
  "../services/authServices.js"
);
// REGISTER
const registerUser =
  async (req, res) => {
    try {
      const result =
        await registerService(
          req.body
        );

      res.status(201).json({
        message:
          "Account created",
        token:
          result.token,
        user:
          result.user,
      });
    } catch (error) {
      res.status(400).json({
        message:
          error.message,
      });
    }
  };

// LOGIN
const loginUser =
  async (req, res) => {
    try {
      const result =
        await loginService(
          req.body
        );

      res.status(200).json({
        message:
          "Login successful",
        token:
          result.token,
        user:
          result.user,
      });
    } catch (error) {
      res.status(400).json({
        message:
          error.message,
      });
    }
  };

module.exports = {
  registerUser,
  loginUser,
};