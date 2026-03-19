import { useState, useEffect } from 'react';
import Sidebar from '../Sidebar';
import NetworkStatus from '../NetworkStatus';
import PersistenceStatus from '../PersistenceStatus';
import useAuth from '../../hooks/useAuth';
import Modal from '../Modal';
import LoadingSpinner from '../LoadingSpinner';
import styles from './DashboardLayout.module.css';

const DashboardLayout = ({ children, pageTitle = '' }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved === 'true';
  });
  const { user, logout } = useAuth();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('darkMode', newMode);
    document.documentElement.setAttribute('data-theme', newMode ? 'dark' : 'light');
  };

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      superadmin: '#9c27b0',
      admin: '#2196f3',
      staff: '#ff9800',
      seller: '#4caf50',
      customer: '#607d8b',
    };
    return colors[role] || '#757575';
  };

  const getRoleLabel = () => {
    if (user?.role === 'superadmin') return 'Super Admin';
    if (user?.role === 'staff') {
      return user?.staffType?.charAt(0).toUpperCase() + user?.staffType?.slice(1);
    }
    return user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1);
  };

  const handleLogout = async () => {
    setShowProfileMenu(false);
    setShowLogoutModal(true);
    
    setTimeout(async () => {
      await logout();
    }, 500);
  };

  return (
    <div className={styles.layout} data-theme={isDarkMode ? 'dark' : 'light'}>
      <Sidebar 
        isCollapsed={isCollapsed} 
        onToggle={toggleSidebar}
        isMobileOpen={isMobileMenuOpen}
        onMobileClose={closeMobileMenu}
      />
      
      <div className={`${styles.mainContent} ${isCollapsed ? styles.collapsed : ''}`}>
        <header className={styles.header}>
          {/* Mobile Menu Button */}
          <button onClick={toggleMobileMenu} className={styles.mobileMenuButton}>
            ☰
          </button>

          {pageTitle ? (
            <h1 className={styles.pageTitle}>{pageTitle}</h1>
          ) : (
            <div className={styles.searchBar}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/>
                <path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={styles.searchInput}
              />
            </div>
          )}
          
          <div className={styles.headerActions}>
            <NetworkStatus />
            
            <button 
              className={styles.darkModeButton}
              onClick={toggleDarkMode}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/>
                  <line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </button>

            <button className={styles.notificationButton}>
              🔔
              <span className={styles.badge}>5</span>
            </button>

            <div className={styles.profileSection}>
              <button 
                className={styles.profileButton}
                onClick={() => setShowProfileMenu(!showProfileMenu)}
              >
                <div className={styles.avatar}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <div className={styles.userInfo}>
                  <div className={styles.userName}>{user?.name}</div>
                  <div 
                    className={styles.userRole}
                    style={{ color: getRoleBadgeColor(user?.role) }}
                  >
                    {getRoleLabel()}
                  </div>
                </div>
                <span className={styles.dropdownArrow}>▼</span>
              </button>

              {showProfileMenu && (
                <div className={styles.profileMenu}>
                  <button 
                    onClick={() => {
                      setShowProfileMenu(false);
                      window.location.href = '/profile';
                    }}
                    className={styles.menuItem}
                  >
                    <span>👤</span>
                    <span>Profile</span>
                  </button>
                  <button onClick={handleLogout} className={styles.menuItem}>
                    <span>🚪</span>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        
        <main className={styles.content}>
          {children}
        </main>
      </div>

      {/* Logout Modal */}
      <Modal isOpen={showLogoutModal} blocking={true}>
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <LoadingSpinner />
          <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#1a1a1a', margin: '1rem 0 0.5rem 0' }}>
            Logging Out
          </h3>
          <p style={{ fontSize: '0.95rem', color: '#666', margin: 0 }}>
            Please wait...
          </p>
        </div>
      </Modal>
      
      {/* Development persistence status indicator */}
      <PersistenceStatus />
    </div>
  );
};

export default DashboardLayout;
