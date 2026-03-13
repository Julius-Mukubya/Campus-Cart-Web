import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import LoadingSpinner from '../../components/LoadingSpinner';
import Modal from '../../components/Modal';
import StoreTable from './StoreTable';
import StoreDetails from './StoreDetails';
import styles from './Sellers.module.css';

const Sellers = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchStores();
  }, [statusFilter]);

  const fetchStores = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, 'stores'), orderBy('createdAt', 'desc'));
      
      if (statusFilter !== 'all') {
        q = query(collection(db, 'stores'), where('status', '==', statusFilter), orderBy('createdAt', 'desc'));
      }
      
      const querySnapshot = await getDocs(q);
      const storesData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      setStores(storesData);
    } catch (error) {
      console.error('Error fetching stores:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewStore = (store) => {
    setSelectedStore(store);
    setShowDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowDetailsModal(false);
    setSelectedStore(null);
  };

  const handleStoreUpdated = () => {
    fetchStores();
    handleCloseModal();
  };

  const filteredStores = stores.filter(store => {
    const matchesSearch = 
      store.storeName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.phone?.includes(searchTerm);
    return matchesSearch;
  });

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Manage Sellers</h1>
            <p className={styles.subtitle}>View and manage all sellers on the platform</p>
          </div>
        </div>

        <div className={styles.filters}>
          <input
            type="text"
            placeholder="Search by store name, email, or phone..."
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
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="suspended">Suspended</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className={styles.loadingContainer}>
            <LoadingSpinner />
            <p>Loading stores...</p>
          </div>
        ) : (
          <StoreTable 
            stores={filteredStores} 
            onView={handleViewStore}
            onRefresh={fetchStores}
          />
        )}

        {/* Store Details Modal */}
        <Modal isOpen={showDetailsModal} onClose={handleCloseModal} showCloseButton>
          <StoreDetails 
            store={selectedStore}
            onClose={handleCloseModal}
            onUpdate={handleStoreUpdated}
          />
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default Sellers;
