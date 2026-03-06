import { useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import styles from './Profile.module.css';

const Profile = () => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: Implement profile update logic
    console.log('Profile updated:', formData);
    setIsEditing(false);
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
      <div className={styles.container}>
        <h1 className={styles.title}>My Profile</h1>
        <p className={styles.subtitle}>Manage your account information</p>

        <div className={styles.profileGrid}>
          {/* Profile Card */}
          <div className={styles.profileCard}>
            <div className={styles.avatarSection}>
              <div className={styles.avatar}>
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <button className={styles.changePhotoBtn}>Change Photo</button>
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
                  disabled={!isEditing}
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

              <div className={styles.formGroup}>
                <label className={styles.label}>Address</label>
                <Input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  disabled={!isEditing}
                  placeholder="Enter your address"
                />
              </div>

              {isEditing && (
                <div className={styles.formActions}>
                  <Button 
                    type="button" 
                    variant="secondary"
                    onClick={() => setIsEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    Save Changes
                  </Button>
                </div>
              )}
            </form>
          </div>

          {/* Security Card */}
          <div className={styles.securityCard}>
            <h3 className={styles.cardTitle}>Security</h3>
            <div className={styles.securityItem}>
              <div>
                <p className={styles.securityLabel}>Password</p>
                <p className={styles.securityDesc}>Last changed 30 days ago</p>
              </div>
              <button className={styles.changeBtn}>Change</button>
            </div>
            <div className={styles.securityItem}>
              <div>
                <p className={styles.securityLabel}>Two-Factor Authentication</p>
                <p className={styles.securityDesc}>Not enabled</p>
              </div>
              <button className={styles.changeBtn}>Enable</button>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
