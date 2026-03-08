// Sidebar navigation configuration for different user roles
import * as Icons from '../components/Icons';

export const sidebarConfig = {
  superadmin: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { 
      icon: 'UsersIcon', 
      label: 'User Management', 
      path: '/users',
      submenu: [
        { label: 'All Users', path: '/users' },
        { label: 'Admins', path: '/users' },
        { label: 'Staff', path: '/users' },
        { label: 'Sellers', path: '/users' },
        { label: 'Customers', path: '/users' },
      ]
    },
    { icon: 'StoreIcon', label: 'Manage Sellers', path: '/sellers' },
    { icon: 'OrdersIcon', label: 'Orders', path: '/orders' },
    { icon: 'PaymentsIcon', label: 'Payments', path: '/payments' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/analytics' },
    { icon: 'SettingsIcon', label: 'Settings', path: '/settings' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/categories' },
    { icon: 'ProductsIcon', label: 'Products', path: '/products' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/tickets' },
    { icon: 'DeliveryIcon', label: 'Delivery', path: '/delivery' },
    { icon: 'LocationIcon', label: 'Locations', path: '/locations' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  admin: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { icon: 'UsersIcon', label: 'User Management', path: '/users' },
    { icon: 'StoreIcon', label: 'Manage Sellers', path: '/sellers' },
    { icon: 'OrdersIcon', label: 'Orders', path: '/orders' },
    { icon: 'PaymentsIcon', label: 'Payments', path: '/payments' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/analytics' },
    { icon: 'SettingsIcon', label: 'Settings', path: '/settings' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/categories' },
    { icon: 'ProductsIcon', label: 'Products', path: '/products' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/tickets' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  coordinator: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { icon: 'OrdersIcon', label: 'Orders', path: '/orders' },
    { icon: 'DeliveryIcon', label: 'Delivery', path: '/delivery' },
    { icon: 'LocationIcon', label: 'Locations', path: '/locations' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/analytics' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  support: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/tickets' },
    { icon: 'UsersIcon', label: 'Users', path: '/users' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  delivery: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { icon: 'OrdersIcon', label: 'My Orders', path: '/orders' },
    { icon: 'DeliveryIcon', label: 'Deliveries', path: '/delivery', primary: true },
    { icon: 'AnalyticsIcon', label: 'Statistics', path: '/analytics' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  seller: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/dashboard' },
    { icon: 'OrdersIcon', label: 'Orders', path: '/orders' },
    { icon: 'ProductsIcon', label: 'Products', path: '/products' },
    { icon: 'PaymentsIcon', label: 'Earnings', path: '/payments' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/analytics' },
    { icon: 'SettingsIcon', label: 'Settings', path: '/settings' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/notifications' },
  ],

  customer: [
    { icon: 'DashboardIcon', label: 'Home', path: '/dashboard' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/categories' },
    { icon: 'OrdersIcon', label: 'My Orders', path: '/orders' },
    { icon: 'ProductsIcon', label: 'Wishlist', path: '/products' },
    { icon: 'PaymentsIcon', label: 'Payments', path: '/payments' },
    { icon: 'SettingsIcon', label: 'Settings', path: '/settings' },
    { icon: 'TicketsIcon', label: 'Support', path: '/tickets' },
  ],
};

// Helper function to get sidebar items based on user role
export const getSidebarItems = (user) => {
  if (!user || !user.role) {
    return [];
  }

  // For staff users, use their staffType
  if (user.role === 'staff' && user.staffType) {
    return sidebarConfig[user.staffType] || [];
  }

  return sidebarConfig[user.role] || [];
};
