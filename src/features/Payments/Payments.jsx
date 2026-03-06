import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Payments = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Payments</h1>
        <p className={styles.subtitle}>Manage payment transactions and methods</p>
        
        <div className={styles.content}>
          <p>Payment management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Payments;
