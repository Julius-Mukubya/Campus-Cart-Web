import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Sellers = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Manage Sellers</h1>
        <p className={styles.subtitle}>View and manage all sellers on the platform</p>
        
        <div className={styles.content}>
          <p>Seller management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Sellers;
