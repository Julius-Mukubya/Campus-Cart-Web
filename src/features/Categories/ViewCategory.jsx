import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './CategoryPages.module.css';

const ViewCategory = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategoryAndProducts();
  }, [categoryId]);

  const fetchCategoryAndProducts = async () => {
    try {
      // Fetch category details
      const categoryDoc = await getDoc(doc(db, 'categories', categoryId));
      if (categoryDoc.exists()) {
        const categoryData = { id: categoryDoc.id, ...categoryDoc.data() };
        setCategory(categoryData);

        // Fetch products in this category
        const productsQuery = query(
          collection(db, 'products'),
          where('categoryId', '==', categoryId)
        );
        const productsSnapshot = await getDocs(productsQuery);
        const productsData = productsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(productsData);
      } else {
        console.error('Category not found');
        navigate('/categories');
      }
    } catch (error) {
      console.error('Error fetching category:', error);
      navigate('/categories');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = date.toDate ? date.toDate() : new Date(date);
    return d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className={styles.loading}>
          <LoadingSpinner />
          <p>Loading category...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!category) {
    return (
      <DashboardLayout>
        <div className={styles.notFound}>
          <h2>Category Not Found</h2>
          <Button onClick={() => navigate('/categories')}>Back to Categories</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className={styles.container}>
        <div className={styles.header}>
          <Button 
            variant="secondary" 
            onClick={() => navigate('/categories')}
            className={styles.backButton}
          >
            ← Back to Categories
          </Button>
          <div className={styles.headerActions}>
            <Button 
              variant="secondary"
              onClick={() => navigate(`/categories/${categoryId}/edit`)}
            >
              Edit Category
            </Button>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.categoryDetails}>
            <div className={styles.categoryHeader}>
              <div className={styles.categoryIcon}>
                {category.icon || '📁'}
              </div>
              <div className={styles.categoryInfo}>
                <h1>{category.name}</h1>
                <p className={styles.description}>{category.description}</p>
                <div className={styles.status}>
                  <span 
                    className={`${styles.statusBadge} ${category.isActive ? styles.active : styles.inactive}`}
                  >
                    {category.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            <div className={styles.detailsGrid}>
              <div className={styles.detailItem}>
                <label>Category ID:</label>
                <span>{category.id}</span>
              </div>
              <div className={styles.detailItem}>
                <label>Sort Order:</label>
                <span>{category.sortOrder || 'N/A'}</span>
              </div>
              <div className={styles.detailItem}>
                <label>Product Count:</label>
                <span>{category.productCount || 0}</span>
              </div>
              <div className={styles.detailItem}>
                <label>Slug:</label>
                <span>{category.slug || 'N/A'}</span>
              </div>
              <div className={styles.detailItem}>
                <label>Created:</label>
                <span>{formatDate(category.createdAt)}</span>
              </div>
              <div className={styles.detailItem}>
                <label>Last Updated:</label>
                <span>{formatDate(category.updatedAt)}</span>
              </div>
            </div>

            {category.svgIcon && (
              <div className={styles.section}>
                <h3>SVG Icon</h3>
                <div className={styles.svgPreview}>
                  <div 
                    className={styles.svgIcon}
                    dangerouslySetInnerHTML={{ __html: category.svgIcon }}
                  />
                  <code className={styles.svgCode}>{category.svgIcon}</code>
                </div>
              </div>
            )}

            <div className={styles.section}>
              <h3>Products in this Category ({products.length})</h3>
              {products.length > 0 ? (
                <div className={styles.productsGrid}>
                  {products.map((product) => (
                    <div key={product.id} className={styles.productCard}>
                      {product.images && product.images[0] && (
                        <img 
                          src={product.images[0]} 
                          alt={product.name}
                          className={styles.productImage}
                        />
                      )}
                      <div className={styles.productInfo}>
                        <h4>{product.name}</h4>
                        <p className={styles.productPrice}>
                          {new Intl.NumberFormat('en-UG', {
                            style: 'currency',
                            currency: 'UGX',
                            minimumFractionDigits: 0
                          }).format(product.price)}
                        </p>
                        <span className={`${styles.productStatus} ${product.status === 'active' ? styles.active : styles.inactive}`}>
                          {product.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className={styles.emptyProducts}>
                  <p>No products in this category yet.</p>
                  <Button onClick={() => navigate('/products')}>
                    Add Products
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewCategory;