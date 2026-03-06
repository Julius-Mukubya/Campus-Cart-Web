import { useLocation } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Users = () => {
  const location = useLocation();
  
  const getPageContent = () => {
    if (location.pathname.includes('/moderation')) {
      return {
        title: 'Content Moderation',
        subtitle: 'Review and moderate user-generated content',
        content: 'Content moderation interface coming soon...'
      };
    } else {
      return {
        title: 'User Management',
        subtitle: 'Manage all users across the platform',
        content: 'User management interface coming soon...'
      };
    }
  };

  const pageContent = getPageContent();

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.container}>
        <h1 className={styles.title}>{pageContent.title}</h1>
        <p className={styles.subtitle}>{pageContent.subtitle}</p>
        
        <div className={styles.content}>
          <p>{pageContent.content}</p>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Users;
