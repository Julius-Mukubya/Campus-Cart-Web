import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Notifications = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Notifications</h1>
        <p className={styles.subtitle}>Manage platform notifications</p>
        
        <div className={styles.content}>
          <p>Notification management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Notifications;
