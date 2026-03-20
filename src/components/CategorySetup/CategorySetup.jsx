import React, { useState } from 'react';
import { addCategories, getCategories } from '../../utils/addCategories';
import Button from '../Button';
import styles from './CategorySetup.module.css';

const CategorySetup = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [categories, setCategories] = useState([]);

  const handleAddCategories = async () => {
    setLoading(true);
    setResult(null);
    
    try {
      const result = await addCategories();
      setResult(result);
      
      if (result.success) {
        // Fetch updated categories
        const updatedCategories = await getCategories();
        setCategories(updatedCategories);
      }
    } catch (error) {
      setResult({ success: false, error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleFetchCategories = async () => {
    setLoading(true);
    try {
      const fetchedCategories = await getCategories();
      setCategories(fetchedCategories);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.categorySetup}>
      <div className={styles.header}>
        <h3>Category Setup</h3>
        <p>Add default categories to your Firebase database</p>
      </div>

      <div className={styles.actions}>
        <Button 
          onClick={handleAddCategories} 
          disabled={loading}
          variant="primary"
        >
          {loading ? 'Adding Categories...' : 'Add Categories'}
        </Button>
        
        <Button 
          onClick={handleFetchCategories} 
          disabled={loading}
          variant="secondary"
        >
          {loading ? 'Loading...' : 'View Categories'}
        </Button>
      </div>

      {result && (
        <div className={`${styles.result} ${result.success ? styles.success : styles.error}`}>
          {result.success ? (
            <div>
              <h4>✅ Success!</h4>
              <p>Added {result.added} categories, skipped {result.skipped} existing ones.</p>
            </div>
          ) : (
            <div>
              <h4>❌ Error</h4>
              <p>{result.error}</p>
            </div>
          )}
        </div>
      )}

      {categories.length > 0 && (
        <div className={styles.categoriesList}>
          <h4>Current Categories ({categories.length})</h4>
          <div className={styles.categories}>
            {categories.map((category) => (
              <div key={category.id} className={styles.categoryItem}>
                <span className={styles.icon}>{category.icon}</span>
                <div className={styles.categoryInfo}>
                  <strong>{category.name}</strong>
                  <p>{category.description}</p>
                  <small>Products: {category.productCount || 0}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.instructions}>
        <h4>Instructions:</h4>
        <ol>
          <li>Click "Add Categories" to insert the default categories</li>
          <li>Categories with emoji icons will be added to Firebase</li>
          <li>Existing categories will be skipped automatically</li>
          <li>You can also run <code>window.addCategories()</code> in browser console</li>
        </ol>
      </div>
    </div>
  );
};

export default CategorySetup;