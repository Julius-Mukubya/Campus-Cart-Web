import { useState, useEffect } from 'react';
import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import useAuth from '../../hooks/useAuth';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './StoreSetup.module.css';

const StoreSetup = ({ store, onUpdate }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState('');
  const [bannerPreview, setBannerPreview] = useState(store?.banner || '');
  const [bannerFile, setBannerFile] = useState(null);
  
  const [formData, setFormData] = useState({
    storeName: '',
    description: '',
    email: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    taxId: '',
  });

  useEffect(() => {
    if (store) {
      setFormData({
        storeName: store.storeName || '',
        description: store.description || '',
        email: store.email || '',
        phone: store.phone || '',
        addressLine1: store.address?.addressLine1 || '',
        addressLine2: store.address?.addressLine2 || '',
        city: store.address?.city || '',
        state: store.address?.state || '',
        postalCode: store.address?.postalCode || '',
        taxId: store.taxId || '',
      });
      setBannerPreview(store.banner || '');
    }
  }, [store]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Banner must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result);
        setBannerFile(file);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file, path) => {
    if (!file) return null;
    try {
      const fileExtension = file.name.split('.').pop();
      const fileName = `${path}_${user.uid}_${Date.now()}.${fileExtension}`;
      const storageRef = ref(storage, `stores/${fileName}`);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.storeName.trim()) {
      setError('Store name is required');
      return;
    }

    setLoading(true);
    setShowSavingModal(true);
    setError('');

    try {
      const storeData = {
        sellerId: user.uid,
        storeName: formData.storeName,
        description: formData.description,
        email: formData.email,
        phone: formData.phone,
        address: {
          addressLine1: formData.addressLine1,
          addressLine2: formData.addressLine2,
          city: formData.city,
          state: formData.state,
          postalCode: formData.postalCode,
        },
        taxId: formData.taxId,
        updatedAt: serverTimestamp(),
      };

      // Upload banner if changed
      if (bannerFile) {
        const bannerUrl = await uploadImage(bannerFile, 'banner');
        if (bannerUrl) storeData.banner = bannerUrl;
      }

      if (store) {
        // Update existing store
        await updateDoc(doc(db, 'stores', store.id), storeData);
      } else {
        // Create new store
        storeData.status = 'pending';
        storeData.rating = 0;
        storeData.totalReviews = 0;
        storeData.totalProducts = 0;
        storeData.totalSales = 0;
        storeData.totalRevenue = 0;
        storeData.createdAt = serverTimestamp();
        
        const storeRef = doc(db, 'stores', user.uid);
        await setDoc(storeRef, storeData);
      }

      setShowSavingModal(false);
      setShowSuccessModal(true);
      setBannerFile(null);

      setTimeout(() => {
        setShowSuccessModal(false);
        onUpdate();
      }, 1500);
    } catch (err) {
      console.error('Error saving store:', err);
      setError(err.message || 'Failed to save store');
      setShowSavingModal(false);
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = () => {
    if (!store) return null;
    
    const statusConfig = {
      pending: { color: '#ff9800', text: 'Pending Approval', message: 'Your store is under review by our team.' },
      approved: { color: '#4caf50', text: 'Approved', message: 'Your store is live and accepting orders!' },
      suspended: { color: '#ef4444', text: 'Suspended', message: 'Your store has been suspended. Contact support for details.' },
      rejected: { color: '#9e9e9e', text: 'Rejected', message: store.rejectionReason || 'Your store application was rejected.' },
    };
    
    return statusConfig[store.status] || null;
  };

  const statusInfo = getStatusInfo();

  return (
    <>
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Store Settings</h1>
            <p className={styles.subtitle}>
              {store ? 'Manage your store information' : 'Set up your store to start selling'}
            </p>
          </div>
          {statusInfo && (
            <div className={styles.statusBadge} style={{ backgroundColor: statusInfo.color }}>
              {statusInfo.text}
            </div>
          )}
        </div>

        {statusInfo && (
          <div className={styles.statusMessage} style={{ borderLeftColor: statusInfo.color }}>
            {statusInfo.message}
          </div>
        )}

        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Store Banner</h3>
            
            <div className={styles.bannerUpload}>
              {bannerPreview ? (
                <img src={bannerPreview} alt="Banner" className={styles.bannerPreview} />
              ) : (
                <div className={styles.bannerPlaceholder}>No banner image</div>
              )}
              <input
                type="file"
                id="bannerInput"
                accept="image/*"
                onChange={handleBannerChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => document.getElementById('bannerInput').click()}
              >
                {bannerPreview ? 'Change Banner' : 'Upload Banner'}
              </button>
              <p className={styles.imageHint}>Max 5MB, 16:9 ratio recommended (e.g., 1920x1080)</p>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Basic Information</h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Store Name *</label>
                <Input
                  type="text"
                  name="storeName"
                  value={formData.storeName}
                  onChange={handleChange}
                  placeholder="Enter store name"
                  required
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Tax ID</label>
                <Input
                  type="text"
                  name="taxId"
                  value={formData.taxId}
                  onChange={handleChange}
                  placeholder="Enter tax ID"
                />
              </div>

              <div className={styles.formGroupFull}>
                <label className={styles.label}>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your store..."
                  className={styles.textarea}
                  rows="3"
                />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Contact Information</h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Email</label>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="store@example.com"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Phone</label>
                <Input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+256 XXX XXX XXX"
                />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Store Address</h3>
            <div className={styles.formGrid}>
              <div className={styles.formGroupFull}>
                <label className={styles.label}>Address Line 1</label>
                <Input
                  type="text"
                  name="addressLine1"
                  value={formData.addressLine1}
                  onChange={handleChange}
                  placeholder="Street address"
                />
              </div>

              <div className={styles.formGroupFull}>
                <label className={styles.label}>Address Line 2</label>
                <Input
                  type="text"
                  name="addressLine2"
                  value={formData.addressLine2}
                  onChange={handleChange}
                  placeholder="Apartment, suite, etc. (optional)"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>City</label>
                <Input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="City"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>State/Region</label>
                <Input
                  type="text"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Postal Code</label>
                <Input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="Postal code"
                />
              </div>
            </div>
          </div>

          <div className={styles.formActions}>
            <Button type="submit" disabled={loading}>
              {loading ? <LoadingSpinner size="small" /> : (store ? 'Update Store' : 'Create Store')}
            </Button>
          </div>
        </form>
      </div>

      {/* Saving Modal */}
      <Modal isOpen={showSavingModal}>
        <div className={styles.modalContent}>
          <LoadingSpinner />
          <h3 className={styles.modalTitle}>
            {store ? 'Updating Store' : 'Creating Store'}
          </h3>
          <p className={styles.modalText}>
            {store ? 'Please wait while we update your store...' : 'Please wait while we set up your store...'}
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
            {store ? 'Store Updated!' : 'Store Created!'}
          </h3>
          <p className={styles.modalText}>
            {store ? 'Your store has been updated successfully.' : 'Your store has been created and is pending approval.'}
          </p>
        </div>
      </Modal>
    </>
  );
};

export default StoreSetup;
