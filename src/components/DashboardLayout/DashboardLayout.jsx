import { useState } from 'react';
import Sidebar from '../Sidebar';
import useAuth from '../../hooks/useAuth';
import styles from './DashboardLayout.module.css';

const DashboardLayout = ({ children, pageTitle = '' }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { user, logout } = useAuth();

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

  return (
    <div className={styles.layout}>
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
                  <a href="/profile" className={styles.menuItem}>
                    <span>👤</span>
                    <span>Profile</span>
                  </a>
                  <button onClick={logout} className={styles.menuItem}>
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
    </div>
  );
};

export default DashboardLayout;
