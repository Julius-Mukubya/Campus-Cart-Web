// Dashboard configurations for different user roles

export const dashboardConfig = {
  superadmin: {
    stats: [
      { icon: 'UsersIcon', label: 'Total Users', value: '1,234', trend: 12.5, isPositive: true },
      { icon: 'StoreIcon', label: 'Active Sellers', value: '89', trend: 8.3, isPositive: true },
      { icon: 'OrdersIcon', label: 'Total Orders', value: '456', trend: -3.2, isPositive: false },
      { icon: 'EarningsIcon', label: 'Revenue', value: 'UGX 45.6M', trend: 15.7, isPositive: true },
    ],
    quickActions: [
      { icon: 'UsersIcon', label: 'Add New User', path: '/superadmin/users' },
      { icon: 'StoreIcon', label: 'Approve Seller', path: '/superadmin/sellers' },
      { icon: 'SettingsIcon', label: 'System Settings', path: '/superadmin/settings' },
      { icon: 'OrdersIcon', label: 'View Reports', path: '/superadmin/analytics' },
    ]
  },

  admin: {
    stats: [
      { icon: 'UsersIcon', label: 'Total Users', value: '1,234', trend: 12.5, isPositive: true },
      { icon: 'StoreIcon', label: 'Active Sellers', value: '89', trend: 8.3, isPositive: true },
      { icon: 'OrdersIcon', label: 'Pending Orders', value: '23', trend: 5.2, isPositive: true },
      { icon: 'TicketsIcon', label: 'Open Tickets', value: '12', trend: -15.3, isPositive: false },
    ],
    quickActions: [
      { icon: 'UsersIcon', label: 'Manage Users', path: '/admin/users' },
      { icon: 'StoreIcon', label: 'Review Sellers', path: '/admin/sellers' },
      { icon: 'OrdersIcon', label: 'View Orders', path: '/admin/orders' },
      { icon: 'TicketsIcon', label: 'Support Tickets', path: '/admin/tickets' },
    ]
  },

  coordinator: {
    stats: [
      { icon: 'OrdersIcon', label: 'Pending Orders', value: '45', trend: 8.5, isPositive: true },
      { icon: 'BatchIcon', label: 'Active Batches', value: '8', trend: 12.0, isPositive: true },
      { icon: 'DeliveryIcon', label: 'In Delivery', value: '32', trend: 5.3, isPositive: true },
      { icon: 'LocationIcon', label: 'HQ Locations', value: '5', trend: 0, isPositive: true },
    ],
    quickActions: [
      { icon: 'OrdersIcon', label: 'Process Orders', path: '/coordinator/orders' },
      { icon: 'DeliveryIcon', label: 'Assign Delivery', path: '/coordinator/assign-delivery' },
      { icon: 'BatchIcon', label: 'Create Batch', path: '/coordinator/batches' },
      { icon: 'AnalyticsIcon', label: 'View Analytics', path: '/coordinator/analytics' },
    ]
  },

  support: {
    stats: [
      { icon: 'TicketsIcon', label: 'Open Tickets', value: '28', trend: -12.5, isPositive: false },
      { icon: 'ChatIcon', label: 'Active Chats', value: '5', trend: 20.0, isPositive: true },
      { icon: 'ModerationIcon', label: 'Pending Reviews', value: '15', trend: 8.3, isPositive: true },
      { icon: 'HelpIcon', label: 'Resolved Today', value: '42', trend: 15.7, isPositive: true },
    ],
    quickActions: [
      { icon: 'TicketsIcon', label: 'View Tickets', path: '/support/tickets' },
      { icon: 'ChatIcon', label: 'Live Chat', path: '/support/chat' },
      { icon: 'ModerationIcon', label: 'Moderation', path: '/support/moderation' },
      { icon: 'FAQIcon', label: 'Manage FAQ', path: '/support/faq' },
    ]
  },

  delivery: {
    stats: [
      { icon: 'OrdersIcon', label: 'Assigned Orders', value: '12', trend: 15.5, isPositive: true },
      { icon: 'DeliveryIcon', label: 'In Progress', value: '5', trend: 8.3, isPositive: true },
      { icon: 'HistoryIcon', label: 'Completed Today', value: '18', trend: 12.0, isPositive: true },
      { icon: 'EarningsIcon', label: 'Today Earnings', value: 'UGX 45K', trend: 20.5, isPositive: true },
    ],
    quickActions: [
      { icon: 'RouteIcon', label: 'Route Planner', path: '/delivery/route-planner' },
      { icon: 'OrdersIcon', label: 'My Orders', path: '/delivery/orders' },
      { icon: 'DeliveryIcon', label: 'Active Deliveries', path: '/delivery/active' },
      { icon: 'StatsIcon', label: 'My Statistics', path: '/delivery/statistics' },
    ]
  },

  seller: {
    stats: [
      { icon: 'ProductsIcon', label: 'Total Products', value: '45', trend: 10.5, isPositive: true },
      { icon: 'OrdersIcon', label: 'Pending Orders', value: '8', trend: 5.3, isPositive: true },
      { icon: 'EarningsIcon', label: 'This Month', value: 'UGX 2.5M', trend: 18.7, isPositive: true },
      { icon: 'ReviewsIcon', label: 'Avg Rating', value: '4.8', trend: 2.1, isPositive: true },
    ],
    quickActions: [
      { icon: 'AddIcon', label: 'Add Product', path: '/seller/add-product' },
      { icon: 'OrdersIcon', label: 'View Orders', path: '/seller/orders' },
      { icon: 'ProductsIcon', label: 'My Products', path: '/seller/products' },
      { icon: 'AnalyticsIcon', label: 'Analytics', path: '/seller/analytics' },
    ]
  },

  customer: {
    stats: [
      { icon: 'OrdersIcon', label: 'Total Orders', value: '24', trend: 15.5, isPositive: true },
      { icon: 'CartIcon', label: 'Cart Items', value: '3', trend: 0, isPositive: true },
      { icon: 'WishlistIcon', label: 'Wishlist', value: '12', trend: 8.3, isPositive: true },
      { icon: 'PaymentsIcon', label: 'Saved Cards', value: '2', trend: 0, isPositive: true },
    ],
    quickActions: [
      { icon: 'HomeIcon', label: 'Browse Products', path: '/customer/home' },
      { icon: 'CartIcon', label: 'View Cart', path: '/customer/cart' },
      { icon: 'OrdersIcon', label: 'My Orders', path: '/customer/orders' },
      { icon: 'TicketsIcon', label: 'Get Support', path: '/customer/support' },
    ]
  },
};

export const getDashboardConfig = (user) => {
  if (!user) return null;
  
  if (user.role === 'superadmin') {
    return dashboardConfig.superadmin;
  }
  
  if (user.role === 'admin') {
    return dashboardConfig.admin;
  }
  
  if (user.role === 'staff') {
    if (user.staffType === 'coordinator') {
      return dashboardConfig.coordinator;
    } else if (user.staffType === 'support') {
      return dashboardConfig.support;
    } else if (user.staffType === 'delivery') {
      return dashboardConfig.delivery;
    }
  }
  
  if (user.role === 'seller') {
    return dashboardConfig.seller;
  }
  
  if (user.role === 'customer') {
    return dashboardConfig.customer;
  }
  
  return null;
};
