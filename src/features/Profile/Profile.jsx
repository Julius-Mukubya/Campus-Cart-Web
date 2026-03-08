import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { db, auth, storage } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './Profile.module.css';

const Profile = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [error, setError] = useState('');
  const [profileImage, setProfileImage] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [hasChanges, setHasChanges] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  // Redirect to login if user is not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      setShowLogoutModal(true);
      const timer = setTimeout(() => {
        navigate('/login');
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [user, authLoading, navigate]);

  // Update form data when user loads
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
      });
      setProfileImage(user.profileImage || '');
    }
  }, [user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setHasChanges(true);
    setError('');
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }

      // Check file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }

      // Create preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result);
        setSelectedFile(file);
        setHasChanges(true);
        setIsEditing(true);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    document.getElementById('photoInput').click();
  };

  const uploadImageToStorage = async (file) => {
    if (!file || !user) return null;

    try {
      // Create a reference to the file location
      // Using profile_images/ to match mobile app structure
      const fileExtension = file.name.split('.').pop();
      const fileName = `profile_${user.uid}_${Date.now()}.${fileExtension}`;
      const storageRef = ref(storage, `profile_images/${fileName}`);

      // Upload the file
      await uploadBytes(storageRef, file);

      // Get the download URL
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowSavingModal(true);
    setError('');

    try {
      if (!user?.uid) {
        throw new Error('User not found');
      }

      const userRef = doc(db, 'users', user.uid);
      const updates = {
        name: formData.name,
        phone: formData.phone,
        updatedAt: serverTimestamp(),
      };

      // Upload image if a new one was selected
      if (selectedFile) {
        const imageUrl = await uploadImageToStorage(selectedFile);
        if (imageUrl) {
          updates.profileImage = imageUrl;
          setProfileImage(imageUrl);
        }
      }

      // Update Firestore
      await updateDoc(userRef, updates);

      // Update local user state
      const updatedUser = { ...user, ...updates };
      localStorage.setItem('user', JSON.stringify(updatedUser));

      setIsEditing(false);
      setHasChanges(false);
      setSelectedFile(null);
      setShowSavingModal(false);
      setShowSuccessModal(true);

      // Trigger user update event
      window.dispatchEvent(new Event('userUpdated'));
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
      setShowSavingModal(false);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowSavingModal(true);
    setError('');

    try {
      // Validate passwords
      if (passwordData.newPassword !== passwordData.confirmPassword) {
        throw new Error('New passwords do not match');
      }

      if (passwordData.newPassword.length < 6) {
        throw new Error('Password must be at least 6 characters');
      }

      // Reauthenticate user
      const credential = EmailAuthProvider.credential(
        auth.currentUser.email,
        passwordData.currentPassword
      );
      await reauthenticateWithCredential(auth.currentUser, credential);

      // Update password
      await updatePassword(auth.currentUser, passwordData.newPassword);

      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setIsChangingPassword(false);
      setShowSavingModal(false);
      setShowSuccessModal(true);
    } catch (err) {
      console.error('Error updating password:', err);
      if (err.code === 'auth/wrong-password') {
        setError('Current password is incorrect');
      } else if (err.code === 'auth/weak-password') {
        setError('Password is too weak');
      } else {
        setError(err.message || 'Failed to update password');
      }
      setShowSavingModal(false);
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      superadmin: '#9c27b0',
      admin: '#2196f3',
      staff: '#ff9800',
      seller: '#4caf50',
      customer: '#607d8b',
    };
    return colors[role] || '#757575';
  };

  const getRoleLabel = () => {
    if (user?.role === 'superadmin') return 'Super Admin';
    if (user?.role === 'staff') {
      return user?.staffType?.charAt(0).toUpperCase() + user?.staffType?.slice(1);
    }
    return user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1);
  };

  return (
    <DashboardLayout pageTitle="">
      {showLogoutModal ? (
        <Modal isOpen={showLogoutModal}>
          <div className={styles.modalContent}>
            <LoadingSpinner />
            <h3 className={styles.modalTitle}>Logging Out</h3>
            <p className={styles.modalText}>Redirecting to login page...</p>
          </div>
        </Modal>
      ) : (
        <div className={styles.container}>
          <h1 className={styles.title}>My Profile</h1>
          <p className={styles.subtitle}>Manage your account information</p>

          {error && <ErrorMessage message={error} />}

          {authLoading || !user ? (
            <div className={styles.loadingContainer}>
              <LoadingSpinner />
              <p>Loading profile...</p>
            </div>
          ) : (
            <div className={styles.profileGrid}>
          {/* Profile Card */}
          <div className={styles.profileCard}>
            <div className={styles.avatarSection}>
              {profileImage ? (
                <img 
                  src={profileImage} 
                  alt="Profile" 
                  className={styles.avatarImage}
                />
              ) : (
                <div className={styles.avatar}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
              )}
              <input
                type="file"
                id="photoInput"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              <button 
                type="button"
                className={styles.changePhotoBtn}
                onClick={triggerFileInput}
              >
                Change Photo
              </button>
            </div>

            <div className={styles.userInfo}>
              <h2 className={styles.userName}>{user?.name}</h2>
              <p className={styles.userEmail}>{user?.email}</p>
              <span 
                className={styles.roleBadge}
                style={{ backgroundColor: getRoleBadgeColor(user?.role) }}
              >
                {getRoleLabel()}
              </span>
            </div>
          </div>

          {/* Profile Form */}
          <div className={styles.formCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>Personal Information</h3>
              {!isEditing && (
                <button 
                  className={styles.editBtn}
                  onClick={() => setIsEditing(true)}
                >
                  Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Full Name</label>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your full name"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address</label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled={true}
                  placeholder="Enter your email"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Phone Number</label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your phone number"
                />
              </div>

              {isEditing && (
                <div className={styles.formActions}>
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={() => {
                      setIsEditing(false);
                      setHasChanges(false);
                      setSelectedFile(null);
                      setProfileImage(user?.profileImage || '');
                      setFormData({
                        name: user?.name || '',
                        email: user?.email || '',
                        phone: user?.phone || '',
                      });
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading || !hasChanges}>
                    {loading ? <LoadingSpinner size="small" /> : 'Save Changes'}
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Security Card */}
          <div className={styles.securityCard}>
            <h3 className={styles.cardTitle}>Security Settings</h3>
            
            {!isChangingPassword ? (
              <div className={styles.securityItem}>
                <div>
                  <p className={styles.securityLabel}>Password</p>
                  <p className={styles.securityDesc}>••••••••</p>
                </div>
                <button 
                  className={styles.changeBtn}
                  onClick={() => setIsChangingPassword(true)}
                >
                  Change Password
                </button>
              </div>
            ) : (
              <form onSubmit={handlePasswordSubmit} className={styles.passwordForm}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Current Password</label>
                  <Input
                    type="password"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>New Password</label>
                  <Input
                    type="password"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Confirm New Password</label>
                  <Input
                    type="password"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    required
                  />
                </div>

                <div className={styles.formActions}>
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={() => {
                      setIsChangingPassword(false);
                      setPasswordData({
                        currentPassword: '',
                        newPassword: '',
                        confirmPassword: '',
                      });
                    }}
                    disabled={loading}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? <LoadingSpinner size="small" /> : 'Update Password'}
                  </Button>
                </div>
              </form>
            )}
          </div>
          </div>
        )}

        {/* Saving Modal */}
        <Modal isOpen={showSavingModal}>
          <div className={styles.modalContent}>
            <LoadingSpinner />
            <h3 className={styles.modalTitle}>Saving Changes</h3>
            <p className={styles.modalText}>Please wait while we update your profile...</p>
          </div>
        </Modal>

        {/* Success Modal */}
        <Modal isOpen={showSuccessModal} onClose={() => setShowSuccessModal(false)}>
          <div className={styles.modalContent}>
            <div className={styles.successIcon}>
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" fill="#4caf50" />
                <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3 className={styles.modalTitle}>Changes Saved!</h3>
            <p className={styles.modalText}>Your profile has been updated successfully.</p>
            <Button onClick={() => setShowSuccessModal(false)}>
              Close
            </Button>
          </div>
        </Modal>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Profile;
