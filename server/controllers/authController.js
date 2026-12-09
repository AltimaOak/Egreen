const authService = require('../services/authService');
const generateToken = require('../utils/generateToken');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

const register = catchAsync(async (req, res) => {
  const user = await authService.registerUser(req.body);
  const token = generateToken(user);

  res.status(201).json({
    token,
    user,
  });
});

const login = catchAsync(async (req, res) => {
  const user = await authService.loginUser(req.body);
  const token = generateToken(user);

  res.json({
    token,
    user,
  });
});

const getMe = catchAsync(async (req, res) => {
  const user = await authService.getUserById(req.user.id);
  res.json({ user });
});

// Self-service password change. Restricted to the super admin only.
// NOTE: Before the RBAC migration the super admin still has role === 'admin'.
// TODO: After the RBAC migration runs, change the check below to
//       `req.user.role !== 'super_admin'` so sub-admins cannot self-serve.
const changePassword = catchAsync(async (req, res) => {
  if (req.user.role !== 'admin') {
    throw new AppError(
      'Only super admins can change their own password',
      403,
      'FORBIDDEN'
    );
  }

  const { currentPassword, newPassword } = req.body;
  await authService.changePassword(req.user.id, currentPassword, newPassword);

  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = { register, login, getMe, changePassword };
