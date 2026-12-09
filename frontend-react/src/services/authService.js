 // Authentication Service
import { api } from '../utils/api';
import { storageService } from './storageService';
import { activityService } from './activityService';

const AUTH_KEY = 'auth_session';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export const authService = {
  /**
   * Log the admin in through the backend API. Only accounts with role 'admin'
   * are granted access.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async login(email, password) {
    if (!email || !password) {
      return { success: false, error: 'Email and password are required.' };
    }

    try {
      const data = await api.post('/api/auth/login', { email, password });
      const user = data?.user;
      if (!user || user.role !== 'admin') {
        return { success: false, error: 'This account does not have admin access.' };
      }

      const now = Date.now();
      const session = {
        token: data.token,
        email,
        username: user.name || email,
        loginTime: now,
        expiryTime: now + SESSION_DURATION,
        role: user.role,
      };

      storageService.save(AUTH_KEY, session);
      await activityService.logActivity('Admin Login', `Admin '${email}' logged in successfully.`);
      return { success: true };
    } catch (err) {
      const apiError = err?.error;
      const message = err?.details?.[0]?.message
        || (typeof apiError === 'string' ? apiError : apiError?.message)
        || (typeof err?.message === 'string' ? err.message : null)
        || 'Unable to connect to server.';
      return { success: false, error: message };
    }
  },

  /**
   * Log out currently authenticated session
   */
  async logout() {
    const session = storageService.load(AUTH_KEY);
    if (session) {
      await activityService.logActivity('Admin Logout', `User '${session.username || session.email}' logged out.`);
    }
    storageService.remove(AUTH_KEY);
  },

  /**
   * Verify if current session is active and valid
   * @returns {boolean}
   */
  isAuthenticated() {
    const session = storageService.load(AUTH_KEY, null);
    if (!session) return false;

    const now = Date.now();
    if (now > session.expiryTime) {
      this.logout(); // expired, clear session
      return false;
    }
    return true;
  },

  /**
   * Get current session info
   * @returns {any}
   */
  getCurrentUser() {
    return storageService.load(AUTH_KEY, null);
  },

  /**
   * Change the current user's password.
   * Requires the current password to re-verify identity.
   * @param {string} currentPassword
   * @param {string} newPassword
   * @returns {Promise<{ success: boolean, error?: string }>}
   */
  async changePassword(currentPassword, newPassword) {
    try {
      await api.post('/api/auth/change-password', {
        currentPassword,
        newPassword,
      });
      return { success: true };
    } catch (err) {
      const apiError = err?.error;
      const message =
        err?.details?.[0]?.message ||
        (typeof apiError === 'string' ? apiError : apiError?.message) ||
        (typeof err?.message === 'string' ? err.message : null) ||
        'Unable to change password.';
      return { success: false, error: message };
    }
  },
};
