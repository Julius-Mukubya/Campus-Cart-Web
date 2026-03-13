import { useState, useEffect } from 'react';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import useAuth from '../../hooks/useAuth';
import Button from '../../components/Button';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import ProductForm from './ProductForm';
import ProductTable from './ProductTable';
import styles from './Products.module.css';

const Products = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [store, setStore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchCategories();
    if (user?.role === 'seller') {
      fetchSellerStore();
    } else {
      fetchAllProducts();
    }
  }, [user, statusFilter]);

  const fetchCategories = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'categories'));
      const categoriesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setCategories(categoriesData);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const fetchSellerStore = async () => {
    try {
      // Get seller's store first
      const storeQuery = query(collection(db, 'stores'), where('sellerId', '==', user.uid));
      const storeSnapshot = await getDocs(storeQuery);
      
      if (!storeSnapshot.empty) {
        const storeData = {
          id: storeSnapshot.docs[0].id,
          ...storeSnapshot.docs[0].data()
        };
        setStore(storeData);
        
        // Then fetch products for this store
        await fetchProducts(storeData.id);
      } else {
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching store:', error);
      setLoading(false);
    }
  };

  const fetchProducts = async (storeId) => {
    try {
      let q = query(
        collection(db, 'products'),
        where('storeId', '==', storeId),
        orderBy('createdAt', 'desc')
      );

      const querySnapshot = await getDocs(q);
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Apply status filter
      let filteredProducts = productsData;
      if (statusFilter !== 'all') {
        filteredProducts = productsData.filter(p => p.status === statusFilter);
      }

      setProducts(filteredProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      if (error.code === 'failed-precondition') {
        setError('Firebase index required. Please click the link in the console to create it, then refresh the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAllProducts = async () => {
    try {
      let q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
      
      const querySnapshot = await getDocs(q);
      const productsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setProducts(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
      if (error.code === 'failed-precondition') {
        setError('Firebase index required. Please click the link in the console to create it, then refresh the page.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = () => {
    if (!store) {
      alert('Please set up your store first in Settings');
      return;
    }
    if (store.status !== 'approved') {
      alert('Your store must be approved before you can add products');
      return;
    }
    setSelectedProduct(null);
    setShowAddModal(true);
  };

  const handleEditProduct = (product) => {
    setSelectedProduct(product);
    setShowEditModal(true);
  };

  const handleCloseModals = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setSelectedProduct(null);
  };

  const handleProductSaved = () => {
    if (user?.role === 'seller') {
      fetchProducts(store.id);
    } else {
      fetchAllProducts();
    }
    handleCloseModals();
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // Show store setup message for sellers without approved store
  if (user?.role === 'seller' && !loading && (!store || store.status !== 'approved')) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.container}>
          <h1 className={styles.title}>Products</h1>
          <p className={styles.subtitle}>Manage your product catalog</p>
          
          <div className={styles.emptyState}>
            {!store ? (
              <>
                <p>You need to set up your store before adding products.</p>
                <Button onClick={() => window.location.href = '/settings'}>
                  Set Up Store
                </Button>
              </>
            ) : store.status === 'pending' ? (
              <p>Your store is pending approval. You'll be able to add products once it's approved.</p>
            ) : store.status === 'suspended' ? (
              <p>Your store is suspended. Contact support for assistance.</p>
            ) : (
              <p>Your store was rejected. Please update your store information in Settings.</p>
            )}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Products</h1>
            <p className={styles.subtitle}>
              {user?.role === 'seller' ? 'Manage your product catalog' : 'View all products on the platform'}
            </p>
          </div>
          {user?.role === 'seller' && (
            <Button onClick={handleAddProduct}>
              Add Product
            </Button>
          )}
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by name, description, or SKU..."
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
            <option value="out_of_stock">Out of Stock</option>
            <option value="discontinued">Discontinued</option>
          </select>
        </div>

        {error && (
          <div style={{ 
            padding: '1rem', 
            background: '#fff3cd', 
            border: '1px solid #ffc107', 
            borderRadius: '8px',
            marginBottom: '1rem',
            color: '#856404'
          }}>
            <strong>Firebase Index Required:</strong> {error}
            <br />
            <a 
              href="https://console.firebase.google.com/v1/r/project/campus-cart-68fb5/firestore/indexes?create_composite=ClJwcm9qZWN0cy9jYW1wdXMtY2FydC02OGZiNS9kYXRhYmFzZXMvKGRlZmF1bHQpL2NvbGxlY3Rpb25Hcm91cHMvcHJvZHVjdHMvaW5kZXhlcy9fEAEaCwoHc3RvcmVJZBABGg0KCWNyZWF0ZWRBdBACGgwKCF9fbmFtZV9fEAI"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: '#1e88e5', textDecoration: 'underline' }}
            >
              Click here to create the index in Firebase Console
            </a>
          </div>
        )}

        {loading ? (
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading products...</p>
          </div>
        ) : (
          <ProductTable 
            products={filteredProducts}
            categories={categories}
            onEdit={handleEditProduct}
            onRefresh={() => user?.role === 'seller' ? fetchProducts(store.id) : fetchAllProducts()}
            canEdit={user?.role === 'seller'}
          />
        )}

        {/* Add Product Modal */}
        <Modal isOpen={showAddModal} onClose={handleCloseModals} showCloseButton>
          <ProductForm 
            store={store}
            onClose={handleCloseModals}
            onSave={handleProductSaved}
          />
        </Modal>

        {/* Edit Product Modal */}
        <Modal isOpen={showEditModal} onClose={handleCloseModals} showCloseButton>
          <ProductForm 
            product={selectedProduct}
            store={store}
            onClose={handleCloseModals}
            onSave={handleProductSaved}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Products;
