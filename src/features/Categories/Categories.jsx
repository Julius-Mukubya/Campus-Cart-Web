import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import CategoryTable from './CategoryTable';
import styles from './Categories.module.css';

const Categories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const q = query(collection(db, 'categories'), orderBy('sortOrder', 'asc'));
      const querySnapshot = await getDocs(q);
      const categoriesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
      // Fallback: try without ordering if sortOrder field doesn't exist
      try {
        const fallbackQuery = collection(db, 'categories');
        const fallbackSnapshot = await getDocs(fallbackQuery);
        const fallbackData = fallbackSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        // Sort by sortOrder if it exists, otherwise by name
        fallbackData.sort((a, b) => {
          if (a.sortOrder && b.sortOrder) {
            return a.sortOrder - b.sortOrder;
          }
          return (a.name || '').localeCompare(b.name || '');
        });
        setCategories(fallbackData);
      } catch (fallbackError) {
        console.error('Error with fallback query:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = () => {
    navigate('/categories/add');
  };

  const filteredCategories = categories.filter(category => {
    const matchesSearch = 
      category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'active' && category.isActive) ||
      (statusFilter === 'inactive' && !category.isActive);
    
    return matchesSearch && matchesStatus;
  });

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Categories</h1>
            <p className={styles.subtitle}>Manage product categories</p>
          </div>
          <Button onClick={handleAddCategory}>
            Add Category
          </Button>
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search categories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading categories...</p>
          </div>
        ) : (
          <CategoryTable 
            categories={filteredCategories}
            onRefresh={fetchCategories}
          />
        )}

      </div>
    </DashboardLayout>
  );
};

export default Categories;
