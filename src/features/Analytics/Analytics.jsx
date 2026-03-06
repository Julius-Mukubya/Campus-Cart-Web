import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Analytics = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Analytics</h1>
        <p className={styles.subtitle}>Platform analytics and insights</p>
        
        <div className={styles.content}>
          <p>Analytics dashboard coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
