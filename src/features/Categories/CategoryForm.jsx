import { useState, useEffect } from 'react';
import { doc, setDoc, updateDoc, serverTimestamp, collection } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './CategoryForm.module.css';

const CategoryForm = ({ category, onClose, onSave }) => {
  const [loading, setLoading] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '',
    order: 0,
    isActive: true,
  });

  useEffect(() => {
    if (category) {
      setFormData({
        name: category.name || '',
        description: category.description || '',
        icon: category.icon || '',
        order: category.order || 0,
        isActive: category.isActive !== undefined ? category.isActive : true,
      });
      setImagePreview(category.image || '');
    }
  }, [category]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setImageFile(file);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (file) => {
    if (!file) return null;
    try {
      const fileExtension = file.name.split('.').pop();
      const fileName = `category_${Date.now()}.${fileExtension}`;
      const storageRef = ref(storage, `categories/${fileName}`);
      await uploadBytes(storageRef, file);
      return await getDownloadURL(storageRef);
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Category name is required');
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
      const categoryData = {
        name: formData.name,
        description: formData.description,
        icon: formData.icon,
        order: parseInt(formData.order) || 0,
        isActive: formData.isActive,
        productCount: 0,
        updatedAt: serverTimestamp(),
      };

      // Upload image if changed
      if (imageFile) {
        const imageUrl = await uploadImage(imageFile);
        if (imageUrl) categoryData.image = imageUrl;
      } else if (category) {
        categoryData.image = category.image || '';
      }

      if (category) {
        // Update existing category
        await updateDoc(doc(db, 'categories', category.id), categoryData);
      } else {
        // Create new category
        categoryData.createdAt = serverTimestamp();
        const categoryRef = doc(collection(db, 'categories'));
        await setDoc(categoryRef, categoryData);
      }

      setShowSavingModal(false);
      setShowSuccessModal(true);

      setTimeout(() => {
        setShowSuccessModal(false);
        onSave();
      }, 1500);
    } catch (err) {
      console.error('Error saving category:', err);
      setError(err.message || 'Failed to save category');
      setShowSavingModal(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.formContainer}>
        <h2 className={styles.formTitle}>{category ? 'Edit Category' : 'Add New Category'}</h2>
        
        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Category Image</h3>
            <div className={styles.imageUpload}>
              {imagePreview ? (
                <img src={imagePreview} alt="Category" className={styles.imagePreview} />
              ) : (
                <div className={styles.imagePlaceholder}>No image</div>
              )}
              <input
                type="file"
                id="imageInput"
                accept="image/*"
                onChange={handleImageChange}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                className={styles.uploadBtn}
                onClick={() => document.getElementById('imageInput').click()}
              >
                {imagePreview ? 'Change Image' : 'Upload Image'}
              </button>
              <p className={styles.imageHint}>Max 5MB, square ratio recommended</p>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Basic Information</h3>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Category Name *</label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter category name"
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe this category..."
                className={styles.textarea}
                rows="3"
              />
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Icon Name</label>
                <Input
                  type="text"
                  name="icon"
                  value={formData.icon}
                  onChange={handleChange}
                  placeholder="e.g., shopping-bag"
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Display Order</label>
                <Input
                  type="number"
                  name="order"
                  value={formData.order}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className={styles.checkboxGroup}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className={styles.checkbox}
                />
                <span>Active Category</span>
              </label>
            </div>
          </div>

          <div className={styles.formActions}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? <LoadingSpinner size="small" /> : (category ? 'Update Category' : 'Create Category')}
            </Button>
          </div>
        </form>
      </div>

      {/* Saving Modal */}
      <Modal isOpen={showSavingModal}>
        <div className={styles.modalContent}>
          <LoadingSpinner />
          <h3 className={styles.modalTitle}>
            {category ? 'Updating Category' : 'Creating Category'}
          </h3>
          <p className={styles.modalText}>
            {category ? 'Please wait while we update the category...' : 'Please wait while we create the category...'}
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
            {category ? 'Category Updated!' : 'Category Created!'}
          </h3>
          <p className={styles.modalText}>
            {category ? 'The category has been updated successfully.' : 'The category has been created successfully.'}
          </p>
        </div>
      </Modal>
    </>
  );
};

export default CategoryForm;
