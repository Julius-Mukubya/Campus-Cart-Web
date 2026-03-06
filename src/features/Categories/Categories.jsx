import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Categories = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Categories</h1>
        <p className={styles.subtitle}>Manage product categories</p>
        
        <div className={styles.content}>
          <p>Category management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Categories;
