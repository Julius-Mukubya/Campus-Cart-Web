import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Settings = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Platform Settings</h1>
        <p className={styles.subtitle}>Configure platform-wide settings</p>
        
        <div className={styles.content}>
          <p>Settings interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
