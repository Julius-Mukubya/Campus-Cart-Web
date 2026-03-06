import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Locations = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>HQ Locations</h1>
        <p className={styles.subtitle}>Manage headquarters and pickup locations</p>
        
        <div className={styles.content}>
          <p>Location management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Locations;
