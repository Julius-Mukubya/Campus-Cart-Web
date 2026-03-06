import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Delivery = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Delivery Management</h1>
        <p className={styles.subtitle}>Manage delivery personnel and routes</p>
        
        <div className={styles.content}>
          <p>Delivery management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Delivery;
