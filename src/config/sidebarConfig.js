// Sidebar navigation configuration for different user roles
import * as Icons from '../components/Icons';

export const sidebarConfig = {
  superadmin: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/superadmin/dashboard' },
    { 
      icon: 'UsersIcon', 
      label: 'User Management', 
      path: '/superadmin/users',
      submenu: [
        { label: 'All Users', path: '/superadmin/users' },
        { label: 'Admins', path: '/superadmin/users/admins' },
        { label: 'Staff', path: '/superadmin/users/staff' },
        { label: 'Sellers', path: '/superadmin/users/sellers' },
        { label: 'Customers', path: '/superadmin/users/customers' },
      ]
    },
    { icon: 'StoreIcon', label: 'Manage Sellers', path: '/superadmin/sellers' },
    { icon: 'OrdersIcon', label: 'All Orders', path: '/superadmin/orders' },
    { icon: 'PaymentsIcon', label: 'Payments', path: '/superadmin/payments' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/superadmin/analytics' },
    { icon: 'SettingsIcon', label: 'Platform Settings', path: '/superadmin/settings' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/superadmin/categories' },
    { icon: 'ProductsIcon', label: 'Products', path: '/superadmin/products' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/superadmin/tickets' },
    { icon: 'DeliveryIcon', label: 'Delivery Management', path: '/superadmin/delivery' },
    { icon: 'LocationIcon', label: 'HQ Locations', path: '/superadmin/locations' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/superadmin/notifications' },
  ],

  admin: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/admin/dashboard' },
    { icon: 'UsersIcon', label: 'User Management', path: '/admin/users' },
    { icon: 'StoreIcon', label: 'Manage Sellers', path: '/admin/sellers' },
    { icon: 'OrdersIcon', label: 'Orders', path: '/admin/orders' },
    { icon: 'PaymentsIcon', label: 'Payments', path: '/admin/payments' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/admin/analytics' },
    { icon: 'SettingsIcon', label: 'Settings', path: '/admin/settings' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/admin/categories' },
    { icon: 'ProductsIcon', label: 'Products', path: '/admin/products' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/admin/tickets' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/admin/notifications' },
  ],

  coordinator: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/coordinator/dashboard' },
    { icon: 'OrdersIcon', label: 'Process Orders', path: '/coordinator/orders' },
    { icon: 'DeliveryIcon', label: 'Assign Delivery', path: '/coordinator/assign-delivery' },
    { icon: 'BatchIcon', label: 'Order Batches', path: '/coordinator/batches' },
    { icon: 'LocationIcon', label: 'HQ Locations', path: '/coordinator/locations' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/coordinator/analytics' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/coordinator/notifications' },
  ],

  support: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/support/dashboard' },
    { icon: 'TicketsIcon', label: 'Support Tickets', path: '/support/tickets' },
    { icon: 'ChatIcon', label: 'Live Chat', path: '/support/chat' },
    { icon: 'ModerationIcon', label: 'Moderation', path: '/support/moderation' },
    { icon: 'HelpIcon', label: 'Help Center', path: '/support/help-center' },
    { icon: 'FAQIcon', label: 'FAQ Management', path: '/support/faq' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/support/notifications' },
  ],

  delivery: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/delivery/dashboard' },
    { icon: 'RouteIcon', label: 'Route Planner', path: '/delivery/route-planner', primary: true },
    { icon: 'OrdersIcon', label: 'My Orders', path: '/delivery/orders' },
    { icon: 'DeliveryIcon', label: 'Active Deliveries', path: '/delivery/active' },
    { icon: 'HistoryIcon', label: 'History', path: '/delivery/history' },
    { icon: 'StatsIcon', label: 'My Statistics', path: '/delivery/statistics' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/delivery/notifications' },
  ],

  seller: [
    { icon: 'DashboardIcon', label: 'Dashboard', path: '/seller/dashboard' },
    { icon: 'OrdersIcon', label: 'My Orders', path: '/seller/orders' },
    { icon: 'ProductsIcon', label: 'My Products', path: '/seller/products' },
    { icon: 'AddIcon', label: 'Add Product', path: '/seller/add-product' },
    { icon: 'EarningsIcon', label: 'Earnings', path: '/seller/earnings' },
    { icon: 'AnalyticsIcon', label: 'Analytics', path: '/seller/analytics' },
    { icon: 'ReviewsIcon', label: 'Reviews', path: '/seller/reviews' },
    { icon: 'SettingsIcon', label: 'Store Settings', path: '/seller/settings' },
    { icon: 'NotificationIcon', label: 'Notifications', path: '/seller/notifications' },
  ],

  customer: [
    { icon: 'HomeIcon', label: 'Home', path: '/customer/home' },
    { icon: 'CategoriesIcon', label: 'Categories', path: '/customer/categories' },
    { icon: 'CartIcon', label: 'Cart', path: '/customer/cart' },
    { icon: 'WishlistIcon', label: 'Wishlist', path: '/customer/wishlist' },
    { icon: 'OrdersIcon', label: 'My Orders', path: '/customer/orders' },
    { icon: 'AddressIcon', label: 'Addresses', path: '/customer/addresses' },
    { icon: 'PaymentsIcon', label: 'Payment Methods', path: '/customer/payments' },
    { icon: 'TicketsIcon', label: 'Support', path: '/customer/support' },
  ],
};

// Get sidebar items based on user role
export const getSidebarItems = (user) => {
  if (!user) return [];
  
  if (user.role === 'superadmin') {
    return sidebarConfig.superadmin;
  }
  
  if (user.role === 'admin') {
    return sidebarConfig.admin;
  }
  
  if (user.role === 'staff') {
    if (user.staffType === 'coordinator') {
      return sidebarConfig.coordinator;
    } else if (user.staffType === 'support') {
      return sidebarConfig.support;
    } else if (user.staffType === 'delivery') {
      return sidebarConfig.delivery;
    }
  }
  
  if (user.role === 'seller') {
    return sidebarConfig.seller;
  }
  
  if (user.role === 'customer') {
    return sidebarConfig.customer;
  }
  
  return [];
};
