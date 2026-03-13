import { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../config/firebase';
import DashboardLayout from '../../components/DashboardLayout';
import useAuth from '../../hooks/useAuth';
import LoadingSpinner from '../../components/LoadingSpinner';
import StoreSetup from './StoreSetup';
import PlatformSettings from './PlatformSettings';
import styles from './Settings.module.css';

const Settings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [store, setStore] = useState(null);

  useEffect(() => {
    if (user?.role === 'seller') {
      fetchSellerStore();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchSellerStore = async () => {
    try {
      const q = query(collection(db, 'stores'), where('sellerId', '==', user.uid));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const storeData = {
          id: querySnapshot.docs[0].id,
          ...querySnapshot.docs[0].data()
        };
        setStore(storeData);
      }
    } catch (error) {
      console.error('Error fetching store:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStoreUpdated = () => {
    fetchSellerStore();
  };

  if (loading) {
    return (
      <DashboardLayout pageTitle="">
        <div className={styles.loadingContainer}>
          <LoadingSpinner />
          <p>Loading settings...</p>
        </div>
      </DashboardLayout>
    );
  }

  // Seller view - Store Setup
  if (user?.role === 'seller') {
    return (
      <DashboardLayout pageTitle="">
        <StoreSetup store={store} onUpdate={handleStoreUpdated} />
      </DashboardLayout>
    );
  }

  // Admin/SuperAdmin view - Platform Settings
  if (user?.role === 'admin' || user?.role === 'superadmin') {
    return (
      <DashboardLayout pageTitle="">
        <PlatformSettings />
      </DashboardLayout>
    );
  }

  // Default view for other roles
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your account settings</p>
        
        <div className={styles.content}>
          <p>Settings for your role coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
