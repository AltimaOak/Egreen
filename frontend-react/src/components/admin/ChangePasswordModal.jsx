import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Modal, Button, Input } from './UI';
import { authService } from '../../services/authService';
import { useAdmin } from '../../contexts/AdminContext';

const ChangePasswordModal = ({ open, onClose }) => {
  const { showToast } = useAdmin();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setSubmitting(false);
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (newPassword.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New password and confirmation do not match.', 'error');
      return;
    }
    if (newPassword === currentPassword) {
      showToast('New password must be different from current password.', 'error');
      return;
    }

    setSubmitting(true);
    const result = await authService.changePassword(currentPassword, newPassword);
    setSubmitting(false);

    if (result.success) {
      showToast('Password changed successfully.', 'success');
      resetForm();
      onClose();
    } else {
      showToast(result.error || 'Failed to change password.', 'error');
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Change Password"
      size="sm"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving…' : 'Change Password'}
          </Button>
        </>
      }
    >
      <Input
        label="Current Password"
        type={showCurrent ? 'text' : 'password'}
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        rightIcon={showCurrent ? <EyeOff /> : <Eye />}
        onRightIconClick={() => setShowCurrent((s) => !s)}
        required
        autoComplete="current-password"
        id="change_password_current"
        name="current_password"
      />
      <Input
        label="New Password"
        type={showNew ? 'text' : 'password'}
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        rightIcon={showNew ? <EyeOff /> : <Eye />}
        onRightIconClick={() => setShowNew((s) => !s)}
        required
        autoComplete="new-password"
        id="change_password_new"
        name="new_password"
      />
      <Input
        label="Confirm New Password"
        type={showConfirm ? 'text' : 'password'}
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        rightIcon={showConfirm ? <EyeOff /> : <Eye />}
        onRightIconClick={() => setShowConfirm((s) => !s)}
        required
        autoComplete="new-password"
        id="change_password_confirm"
        name="confirm_password"
      />
      <p style={{ fontSize: '0.75rem', color: 'var(--color-muted)', margin: 0, marginTop: 4 }}>
        Must be at least 8 characters. Use a mix of letters, numbers, and symbols.
      </p>
    </Modal>
  );
};

export default ChangePasswordModal;
