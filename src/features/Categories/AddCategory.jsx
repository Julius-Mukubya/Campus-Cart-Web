import React from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import CategoryForm from './CategoryForm';
import Button from '../../components/Button';
import styles from './CategoryPages.module.css';

const AddCategory = () => {
  const navigate = useNavigate();

  const handleSave = () => {
    navigate('/categories');
  };

  const handleCancel = () => {
    navigate('/categories');
  };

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
          <h1>Add New Category</h1>
        </div>

        <div className={styles.content}>
          <CategoryForm 
            onClose={handleCancel}
            onSave={handleSave}
          />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddCategory;