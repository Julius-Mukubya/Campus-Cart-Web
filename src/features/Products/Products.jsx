import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Products = () => {
  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>Products</h1>
        <p className={styles.subtitle}>View and manage all products</p>
        
        <div className={styles.content}>
          <p>Product management interface coming soon...</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Products;
