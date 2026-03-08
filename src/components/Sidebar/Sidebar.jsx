import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getSidebarItems } from '../../config/sidebarConfig';
import * as Icons from '../Icons';
import styles from './Sidebar.module.css';

const Sidebar = ({ isCollapsed, onToggle, isMobileOpen, onMobileClose }) => {
  const location = useLocation();
  const [expandedMenus, setExpandedMenus] = useState({});

  // Get user from localStorage for sidebar config
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const sidebarItems = getSidebarItems(user);

  const isActive = (path) => {
    return location.pathname === path;
  };

  const toggleSubmenu = (index) => {
    setExpandedMenus(prev => ({
      ...prev,
      [index]: !prev[index]
    }));
  };

  const renderIcon = (iconName) => {
    const IconComponent = Icons[iconName];
    return IconComponent ? <IconComponent /> : null;
  };

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`${styles.mobileOverlay} ${isMobileOpen ? styles.visible : ''}`}
        onClick={onMobileClose}
      />

      {/* Sidebar */}
      <div 
        className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} ${isMobileOpen ? styles.mobileOpen : ''}`}
        data-sidebar="true"
      >
        {/* Logo Section */}
        <div className={styles.logoSection}>
          <div className={styles.logo}>
            <img src="/assets/app_icon.svg" alt="Campus Cart" className={styles.logoImage} />
            {!isCollapsed && <span className={styles.logoText}>Campus Cart</span>}
          </div>
          <button onClick={onToggle} className={styles.toggleButton}>
            {isCollapsed ? '→' : '←'}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className={styles.nav}>
          {sidebarItems.map((item, index) => (
            <div key={index}>
              {item.submenu ? (
                <>
                  <button
                    onClick={() => toggleSubmenu(index)}
                    className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
                  >
                    <span className={styles.icon}>{renderIcon(item.icon)}</span>
                    {!isCollapsed && (
                      <>
                        <span className={styles.label}>{item.label}</span>
                        <span className={styles.arrow}>
                          {expandedMenus[index] ? '▼' : '▶'}
                        </span>
                      </>
                    )}
                  </button>
                  {expandedMenus[index] && !isCollapsed && (
                    <div className={styles.submenu}>
                      {item.submenu.map((subItem, subIndex) => (
                        <Link
                          key={subIndex}
                          to={subItem.path}
                          className={`${styles.submenuItem} ${isActive(subItem.path) ? styles.active : ''}`}
                          onClick={onMobileClose}
                        >
                          <span className={styles.submenuLabel}>{subItem.label}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <Link
                  to={item.path}
                  className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''} ${item.primary ? styles.primary : ''}`}
                  onClick={onMobileClose}
                >
                  <span className={styles.icon}>{renderIcon(item.icon)}</span>
                  {!isCollapsed && <span className={styles.label}>{item.label}</span>}
                </Link>
              )}
            </div>
          ))}
        </nav>
      </div>
    </>
  );
};

export default Sidebar;
