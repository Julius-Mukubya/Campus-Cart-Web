import { useLocation } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import styles from '../Shared.module.css';

const Tickets = () => {
  const location = useLocation();
  
  const getPageContent = () => {
    if (location.pathname.includes('/chat')) {
      return {
        title: 'Live Chat',
        subtitle: 'Manage live customer support chats',
        content: 'Live chat interface coming soon...'
      };
    } else if (location.pathname.includes('/help-center')) {
      return {
        title: 'Help Center',
        subtitle: 'Manage help center articles and resources',
        content: 'Help center management interface coming soon...'
      };
    } else if (location.pathname.includes('/faq')) {
      return {
        title: 'FAQ Management',
        subtitle: 'Create and manage frequently asked questions',
        content: 'FAQ management interface coming soon...'
      };
    } else {
      return {
        title: 'Support Tickets',
        subtitle: 'Manage customer support tickets',
        content: 'Support ticket interface coming soon...'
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

export default Tickets;
