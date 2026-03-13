import { useState, useEffect } from 'react';
import { collection, query, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import CategoryForm from './CategoryForm';
import CategoryTable from './CategoryTable';
import styles from './Categories.module.css';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
      const querySnapshot = await getDocs(q);
      const categoriesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setShowAddModal(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setShowEditModal(true);
  };

  const handleCloseModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedCategory(null);
  };

  const handleCategorySaved = () => {
    fetchCategories();
    handleCloseModals();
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
            onEdit={handleEditCategory}
            onRefresh={fetchCategories}
          />
        )}

        {/* Add Category Modal */}
        <Modal isOpen={showAddModal} onClose={handleCloseModals} showCloseButton>
          <CategoryForm 
            onClose={handleCloseModals}
            onSave={handleCategorySaved}
          />
        </Modal>

        {/* Edit Category Modal */}
        <Modal isOpen={showEditModal} onClose={handleCloseModals} showCloseButton>
          <CategoryForm 
            category={selectedCategory}
            onClose={handleCloseModals}
            onSave={handleCategorySaved}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Categories;
