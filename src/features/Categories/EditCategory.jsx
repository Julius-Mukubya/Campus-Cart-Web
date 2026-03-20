import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import CategoryForm from './CategoryForm';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import styles from './CategoryPages.module.css';

const EditCategory = () => {
  const { categoryId } = useParams();
  const navigate = useNavigate();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategory();
  }, [categoryId]);

  const fetchCategory = async () => {
    try {
      const categoryDoc = await getDoc(doc(db, 'categories', categoryId));
      if (categoryDoc.exists()) {
        setCategory({ id: categoryDoc.id, ...categoryDoc.data() });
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

  const handleSave = () => {
    navigate('/categories');
  };

  const handleCancel = () => {
    navigate('/categories');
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
            onClick={handleCancel}
            className={styles.backButton}
          >
            ← Back to Categories
          </Button>
          <h1>Edit Category</h1>
        </div>

        <div className={styles.content}>
          <CategoryForm 
            category={category}
            onClose={handleCancel}
            onSave={handleSave}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default EditCategory;