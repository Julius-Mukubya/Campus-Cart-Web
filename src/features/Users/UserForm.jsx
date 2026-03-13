import { useState, useEffect } from 'react';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, secondaryAuth } from '../../config/firebase';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './UserForm.module.css';

const UserForm = ({ user, onClose, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    role: 'customer',
    staffType: '',
    isActive: true,
    password: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || 'customer',
        staffType: user.staffType || '',
        isActive: user.isActive !== undefined ? user.isActive : true,
        password: '', // Never populate password
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Name is required');
      return false;
    }
    if (!formData.email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!user && !formData.password) {
      setError('Password is required for new users');
      return false;
    }
    if (!user && formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    if (formData.role === 'staff' && !formData.staffType) {
      setError('Staff type is required for staff role');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setShowSavingModal(true);
    setError('');

    try {
      if (user) {
        // Update existing user
        const userRef = doc(db, 'users', user.id);
        const updateData = {
          name: formData.name,
          phone: formData.phone,
          role: formData.role,
          isActive: formData.isActive,
          updatedAt: serverTimestamp(),
        };

        if (formData.role === 'staff') {
          updateData.staffType = formData.staffType;
        } else {
          updateData.staffType = null;
        }

        await updateDoc(userRef, updateData);
      } else {
        // Create new user using secondary auth to avoid logging out admin
        const userCredential = await createUserWithEmailAndPassword(
          secondaryAuth,
          formData.email,
          formData.password
        );

        const newUserData = {
          userId: userCredential.user.uid,
          email: formData.email,
          name: formData.name,
          phone: formData.phone,
          role: formData.role,
          isActive: formData.isActive,
          isEmailVerified: false,
          totalOrders: 0,
          totalSpent: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        if (formData.role === 'staff') {
          newUserData.staffType = formData.staffType;
          newUserData.rating = 0;
          newUserData.completedDeliveries = 0;
        }

        await setDoc(doc(db, 'users', userCredential.user.uid), newUserData);
        
        // Sign out from secondary auth to clean up
        await signOut(secondaryAuth);
      }

      setShowSavingModal(false);
      setShowSuccessModal(true);

      // Close success modal and refresh after 1.5 seconds
      setTimeout(() => {
        setShowSuccessModal(false);
        onSave();
      }, 1500);
    } catch (err) {
      console.error('Error saving user:', err);
      setShowSavingModal(false);
      if (err.code === 'auth/email-already-in-use') {
        setError('Email is already in use');
      } else if (err.code === 'auth/invalid-email') {
        setError('Invalid email address');
      } else if (err.code === 'auth/weak-password') {
        setError('Password is too weak');
      } else {
        setError(err.message || 'Failed to save user');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.formContainer}>
        <h2 className={styles.formTitle}>{user ? 'Edit User' : 'Add New User'}</h2>
        
        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGroup}>
          <label className={styles.label}>Full Name *</label>
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter full name"
            required
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Email Address *</label>
          <Input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
            disabled={!!user}
            required
          />
        </div>

        {!user && (
          <div className={styles.formGroup}>
            <label className={styles.label}>Password *</label>
            <Input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password (min 6 characters)"
              required
            />
          </div>
        )}

        <div className={styles.formGroup}>
          <label className={styles.label}>Phone Number</label>
          <Input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Enter phone number"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Role *</label>
          <select
            name="role"
            value={formData.role}
            onChange={handleChange}
            className={styles.select}
            required
          >
            <option value="customer">Customer</option>
            <option value="seller">Seller</option>
            <option value="staff">Staff</option>
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
          </select>
        </div>

        {formData.role === 'staff' && (
          <div className={styles.formGroup}>
            <label className={styles.label}>Staff Type *</label>
            <select
              name="staffType"
              value={formData.staffType}
              onChange={handleChange}
              className={styles.select}
              required
            >
              <option value="">Select staff type</option>
              <option value="coordinator">Coordinator</option>
              <option value="support">Support</option>
              <option value="delivery">Delivery</option>
            </select>
          </div>
        )}

        <div className={styles.checkboxGroup}>
          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
              className={styles.checkbox}
            />
            <span>Active Account</span>
          </label>
        </div>

        <div className={styles.formActions}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <LoadingSpinner size="small" /> : (user ? 'Update User' : 'Create User')}
          </Button>
        </div>
      </form>
    </div>

    {/* Saving Modal */}
    <Modal isOpen={showSavingModal}>
      <div className={styles.modalContent}>
        <LoadingSpinner />
        <h3 className={styles.modalTitle}>
          {user ? 'Updating User' : 'Creating User'}
        </h3>
        <p className={styles.modalText}>
          {user ? 'Please wait while we update the user...' : 'Please wait while we create the user account...'}
        </p>
      </div>
    </Modal>

    {/* Success Modal */}
    <Modal isOpen={showSuccessModal}>
      <div className={styles.modalContent}>
        <div className={styles.successIcon}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" fill="#4caf50" />
            <path d="M9 12l2 2 4-4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h3 className={styles.modalTitle}>
          {user ? 'User Updated!' : 'User Created!'}
        </h3>
        <p className={styles.modalText}>
          {user ? 'The user has been updated successfully.' : 'The user account has been created successfully.'}
        </p>
      </div>
    </Modal>
  </>
  );
};

export default UserForm;
