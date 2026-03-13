import { useState, useEffect } from 'react';
import { doc, setDoc, updateDoc, serverTimestamp, collection, getDocs } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import ErrorMessage from '../../components/ErrorMessage';
import Modal from '../../components/Modal';
import styles from './ProductForm.module.css';

const ProductForm = ({ product, store, onClose, onSave }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [showSavingModal, setShowSavingModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [variants, setVariants] = useState([]);
  const [specifications, setSpecifications] = useState([]);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    compareAtPrice: '',
    discount: '',
    stock: '',
    sku: '',
    category: '',
    tags: '',
    status: 'active',
  });

  const totalSteps = 4;

  useEffect(() => {
    fetchCategories();
    if (product) {
      // Calculate discount from compareAtPrice if it exists
      let discountPercent = '';
      let originalPrice = '';
      
      if (product.discount) {
        discountPercent = product.discount;
      } else if (product.compareAtPrice && product.price && product.compareAtPrice > product.price) {
        discountPercent = Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100);
      }
      
      originalPrice = product.compareAtPrice || product.price || '';
      
      setFormData({
        name: product.name || '',
        description: product.description || '',
        compareAtPrice: originalPrice,
        discount: discountPercent || '',
        stock: product.stock || '',
        sku: product.sku || '',
        category: product.category || '',
        tags: product.tags?.join(', ') || '',
        status: product.status || 'active',
      });
      setImagePreviews(product.images || []);
      
      // Load variants
      if (product.variants && Array.isArray(product.variants)) {
        setVariants(product.variants);
      }
      
      // Load specifications
      if (product.specifications) {
        const specsArray = Object.entries(product.specifications).map(([key, value]) => ({
          key,
          value
        }));
        setSpecifications(specsArray);
      }
    }
  }, [product]);

  const fetchCategories = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'categories'));
      const categoriesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCategories(categoriesData.filter(cat => cat.isActive));
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + imagePreviews.length > 5) {
      setError('Maximum 5 images allowed');
      return;
    }

    const validFiles = [];
    const previews = [];

    files.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        setError('Each image must be less than 5MB');
        return;
      }
      if (!file.type.startsWith('image/')) {
        setError('Please select image files only');
        return;
      }
      validFiles.push(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        previews.push(reader.result);
        if (previews.length === validFiles.length) {
          setImagePreviews([...imagePreviews, ...previews]);
          setImageFiles([...imageFiles, ...validFiles]);
          setError('');
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
    setImageFiles(imageFiles.filter((_, i) => i !== index));
  };

  const uploadImages = async () => {
    const uploadedUrls = [];
    
    for (const file of imageFiles) {
      try {
        const fileExtension = file.name.split('.').pop();
        const fileName = `product_${store.id}_${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExtension}`;
        const storageRef = ref(storage, `products/${fileName}`);
        await uploadBytes(storageRef, file);
        const url = await getDownloadURL(storageRef);
        uploadedUrls.push(url);
      } catch (error) {
        console.error('Error uploading image:', error);
        throw new Error('Failed to upload images');
      }
    }
    
    return uploadedUrls;
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError('Product name is required');
      return false;
    }
    if (!formData.compareAtPrice || parseFloat(formData.compareAtPrice) <= 0) {
      setError('Valid original price is required');
      return false;
    }
    if (!formData.stock || parseInt(formData.stock) < 0) {
      setError('Valid stock quantity is required');
      return false;
    }
    if (!formData.category) {
      setError('Category is required');
      return false;
    }
    if (!product && imagePreviews.length === 0) {
      setError('At least one product image is required');
      return false;
    }
    if (formData.discount && (parseFloat(formData.discount) < 0 || parseFloat(formData.discount) > 100)) {
      setError('Discount must be between 0 and 100');
      return false;
    }
    return true;
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const calculateSellingPrice = () => {
    if (formData.compareAtPrice && formData.discount) {
      const originalPrice = parseFloat(formData.compareAtPrice);
      const discountPercent = parseFloat(formData.discount);
      if (originalPrice > 0 && discountPercent >= 0 && discountPercent <= 100) {
        return originalPrice * (1 - discountPercent / 100);
      }
    }
    return formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : 0;
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!formData.name.trim()) {
        setError('Product name is required');
        return;
      }
      if (!formData.category) {
        setError('Category is required');
        return;
      }
    }
    if (currentStep === 2) {
      if (!formData.compareAtPrice || parseFloat(formData.compareAtPrice) <= 0) {
        setError('Valid original price is required');
        return;
      }
      if (!formData.stock || parseInt(formData.stock) < 0) {
        setError('Valid stock quantity is required');
        return;
      }
      if (formData.discount && (parseFloat(formData.discount) < 0 || parseFloat(formData.discount) > 100)) {
        setError('Discount must be between 0 and 100');
        return;
      }
    }
    if (currentStep === 3) {
      if (!product && imagePreviews.length === 0) {
        setError('At least one product image is required');
        return;
      }
    }
    setError('');
    setCurrentStep(prev => Math.min(prev + 1, totalSteps));
  };

  const handlePrevious = () => {
    setError('');
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  // Variant management
  const addVariant = () => {
    setVariants([...variants, { name: '', options: '' }]);
  };

  const updateVariant = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  // Specification management
  const addSpecification = () => {
    setSpecifications([...specifications, { key: '', value: '' }]);
  };

  const updateSpecification = (index, field, value) => {
    const updated = [...specifications];
    updated[index][field] = value;
    setSpecifications(updated);
  };

  const removeSpecification = (index) => {
    setSpecifications(specifications.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    setShowSavingModal(true);
    setError('');

    try {
      // Calculate selling price from original price and discount
      const compareAtPrice = parseFloat(formData.compareAtPrice);
      const discountPercent = formData.discount ? parseFloat(formData.discount) : 0;
      const sellingPrice = compareAtPrice * (1 - discountPercent / 100);

      // Process variants
      const processedVariants = variants
        .filter(v => v.name.trim() && v.options.trim())
        .map(v => ({
          name: v.name.trim(),
          options: v.options.split(',').map(opt => opt.trim()).filter(opt => opt)
        }));

      // Process specifications
      const processedSpecs = {};
      specifications
        .filter(s => s.key.trim() && s.value.trim())
        .forEach(s => {
          processedSpecs[s.key.trim()] = s.value.trim();
        });

      const productData = {
        storeId: store.id,
        sellerId: store.sellerId,
        name: formData.name,
        description: formData.description,
        price: sellingPrice,
        compareAtPrice: discountPercent > 0 ? compareAtPrice : null,
        discount: discountPercent > 0 ? discountPercent : null,
        stock: parseInt(formData.stock),
        sku: formData.sku,
        category: formData.category,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
        variants: processedVariants.length > 0 ? processedVariants : null,
        specifications: Object.keys(processedSpecs).length > 0 ? processedSpecs : null,
        status: formData.status,
        currency: 'UGX',
        rating: 0,
        totalReviews: 0,
        totalSales: 0,
        views: 0,
        isFeatured: false,
        isActive: true,
        updatedAt: serverTimestamp(),
      };

      // Upload new images if any
      if (imageFiles.length > 0) {
        const newImageUrls = await uploadImages();
        const existingImages = product ? product.images || [] : [];
        productData.images = [...existingImages, ...newImageUrls];
      } else if (product) {
        productData.images = product.images || [];
      }

      if (product) {
        // Update existing product
        await updateDoc(doc(db, 'products', product.id), productData);
      } else {
        // Create new product
        productData.createdAt = serverTimestamp();
        const productRef = doc(collection(db, 'products'));
        await setDoc(productRef, productData);
      }

      setShowSavingModal(false);
      setShowSuccessModal(true);

      setTimeout(() => {
        setShowSuccessModal(false);
        onSave();
      }, 1500);
    } catch (err) {
      console.error('Error saving product:', err);
      setError(err.message || 'Failed to save product');
      setShowSavingModal(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.formContainer}>
        <div className={styles.header}>
          <h2 className={styles.formTitle}>{product ? 'Edit Product' : 'Add New Product'}</h2>
          <div className={styles.stepIndicator}>
            Step {currentStep} of {totalSteps}
          </div>
        </div>

        <div className={styles.progressBar}>
          <div 
            className={styles.progressFill} 
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>
        
        {error && <ErrorMessage message={error} />}

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Step 1: Basic Information */}
          {currentStep === 1 && (
            <div className={styles.step}>
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Basic Information</h3>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Product Name *</label>
                  <Input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Describe your product..."
                    className={styles.textarea}
                    rows="3"
                  />
                </div>

                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={styles.select}
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>SKU</label>
                    <Input
                      type="text"
                      name="sku"
                      value={formData.sku}
                      onChange={handleChange}
                      placeholder="Product SKU"
                    />
                  </div>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Tags (comma separated)</label>
                  <Input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    placeholder="e.g., electronics, gadgets, trending"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Pricing & Inventory */}
          {currentStep === 2 && (
            <div className={styles.step}>
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Pricing & Inventory</h3>
                <div className={styles.formGrid}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Original Price (UGX) *</label>
                    <Input
                      type="number"
                      name="compareAtPrice"
                      value={formData.compareAtPrice}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Discount (%)</label>
                    <Input
                      type="number"
                      name="discount"
                      value={formData.discount}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      max="100"
                      step="0.01"
                    />
                  </div>
                </div>

                {formData.compareAtPrice && (
                  <div className={styles.pricePreview}>
                    <div className={styles.pricePreviewLabel}>Selling Price:</div>
                    <div className={styles.pricePreviewValue}>
                      {formatPrice(calculateSellingPrice())}
                    </div>
                    {formData.discount && parseFloat(formData.discount) > 0 && (
                      <div className={styles.savingsHint}>
                        Customer saves {formatPrice(parseFloat(formData.compareAtPrice) - calculateSellingPrice())} ({formData.discount}% off)
                      </div>
                    )}
                  </div>
                )}

                <div className={styles.formGrid} style={{ marginTop: '1rem' }}>
                  <div className={styles.formGroup}>
                    <label className={styles.label}>Stock Quantity *</label>
                    <Input
                      type="number"
                      name="stock"
                      value={formData.stock}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label className={styles.label}>Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className={styles.select}
                    >
                      <option value="active">Active</option>
                      <option value="out_of_stock">Out of Stock</option>
                      <option value="discontinued">Discontinued</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Product Images */}
          {currentStep === 3 && (
            <div className={styles.step}>
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Product Images</h3>
                <div className={styles.imageUpload}>
                  <div className={styles.imagePreviews}>
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className={styles.imagePreview}>
                        <img src={preview} alt={`Preview ${index + 1}`} />
                        <button
                          type="button"
                          className={styles.removeImageBtn}
                          onClick={() => removeImage(index)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    {imagePreviews.length < 5 && (
                      <label className={styles.addImageBtn}>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleImageChange}
                          style={{ display: 'none' }}
                        />
                        <span>+</span>
                        <span>Add Image</span>
                      </label>
                    )}
                  </div>
                  <p className={styles.imageHint}>Max 5 images, 5MB each</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Variants & Specifications */}
          {currentStep === 4 && (
            <div className={styles.step}>
              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Variants (Optional)</h3>
                <p className={styles.sectionHint}>Add product variants like Size, Color, etc.</p>
                {variants.map((variant, index) => (
                  <div key={index} className={styles.variantRow}>
                    <Input
                      type="text"
                      value={variant.name}
                      onChange={(e) => updateVariant(index, 'name', e.target.value)}
                      placeholder="Variant name (e.g., Size)"
                    />
                    <Input
                      type="text"
                      value={variant.options}
                      onChange={(e) => updateVariant(index, 'options', e.target.value)}
                      placeholder="Options (e.g., S, M, L, XL)"
                    />
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => removeVariant(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" className={styles.addBtn} onClick={addVariant}>
                  + Add Variant
                </button>
              </div>

              <div className={styles.section}>
                <h3 className={styles.sectionTitle}>Specifications (Optional)</h3>
                <p className={styles.sectionHint}>Add product specifications like Weight, Dimensions, etc.</p>
                {specifications.map((spec, index) => (
                  <div key={index} className={styles.variantRow}>
                    <Input
                      type="text"
                      value={spec.key}
                      onChange={(e) => updateSpecification(index, 'key', e.target.value)}
                      placeholder="Specification name (e.g., Weight)"
                    />
                    <Input
                      type="text"
                      value={spec.value}
                      onChange={(e) => updateSpecification(index, 'value', e.target.value)}
                      placeholder="Value (e.g., 500g)"
                    />
                    <button
                      type="button"
                      className={styles.removeBtn}
                      onClick={() => removeSpecification(index)}
                    >
                      ×
                    </button>
                  </div>
                ))}
                <button type="button" className={styles.addBtn} onClick={addSpecification}>
                  + Add Specification
                </button>
              </div>
            </div>
          )}

          <div className={styles.formActions}>
            {currentStep > 1 && (
              <Button type="button" variant="secondary" onClick={handlePrevious} disabled={loading}>
                Previous
              </Button>
            )}
            {currentStep < totalSteps ? (
              <Button type="button" onClick={handleNext} disabled={loading}>
                Next
              </Button>
            ) : (
              <>
                <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
                  Cancel
                </Button>
                <Button type="submit" disabled={loading}>
                  {loading ? <LoadingSpinner size="small" /> : (product ? 'Update Product' : 'Create Product')}
                </Button>
              </>
            )}
          </div>
        </form>
      </div>

      {/* Saving Modal */}
      <Modal isOpen={showSavingModal}>
        <div className={styles.modalContent}>
          <LoadingSpinner />
          <h3 className={styles.modalTitle}>
            {product ? 'Updating Product' : 'Creating Product'}
          </h3>
          <p className={styles.modalText}>
            {product ? 'Please wait while we update the product...' : 'Please wait while we create the product...'}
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
            {product ? 'Product Updated!' : 'Product Created!'}
          </h3>
          <p className={styles.modalText}>
            {product ? 'The product has been updated successfully.' : 'The product has been created successfully.'}
          </p>
        </div>
      </Modal>
    </>
  );
};

export default ProductForm;
