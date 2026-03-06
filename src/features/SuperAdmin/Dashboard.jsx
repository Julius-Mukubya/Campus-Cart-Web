import React from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import * as Icons from '../../components/Icons';
import styles from './Dashboard.module.css';

const SuperAdminDashboard = () => {
  const stats = [
    { icon: 'UsersIcon', label: 'Total Users', value: '1,234', trend: 12.5, isPositive: true },
    { icon: 'StoreIcon', label: 'Active Sellers', value: '89', trend: 8.3, isPositive: true },
    { icon: 'OrdersIcon', label: 'Total Orders', value: '456', trend: -3.2, isPositive: false },
    { icon: 'EarningsIcon', label: 'Revenue', value: 'UGX 45.6M', trend: 15.7, isPositive: true },
  ];

  const revenueData = [
    { month: 'Jan', value: 28 },
    { month: 'Feb', value: 35 },
    { month: 'Mar', value: 32 },
    { month: 'Apr', value: 42 },
    { month: 'May', value: 38 },
    { month: 'Jun', value: 45 },
  ];

  const userGrowthData = [
    { month: 'Jan', value: 850 },
    { month: 'Feb', value: 920 },
    { month: 'Mar', value: 1050 },
    { month: 'Apr', value: 1100 },
    { month: 'May', value: 1180 },
    { month: 'Jun', value: 1234 },
  ];

  const quickActions = [
    { icon: 'UsersIcon', label: 'Add New User', color: '#1e88e5' },
    { icon: 'StoreIcon', label: 'Approve Seller', color: '#1e88e5' },
    { icon: 'SettingsIcon', label: 'System Settings', color: '#1e88e5' },
    { icon: 'OrdersIcon', label: 'View Reports', color: '#1e88e5' },
  ];

  const renderIcon = (iconName) => {
    const IconComponent = Icons[iconName];
    return IconComponent ? <IconComponent /> : null;
  };

  const maxRevenue = Math.max(...revenueData.map(d => d.value));
  const maxUsers = Math.max(...userGrowthData.map(d => d.value));

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.dashboard}>
        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          {stats.map((stat, index) => (
            <div key={index} className={styles.statCard}>
              <div className={styles.statIcon}>
                {renderIcon(stat.icon)}
              </div>
              <div className={styles.statInfo}>
                <div className={styles.statLabel}>{stat.label}</div>
                <div className={styles.statValue}>{stat.value}</div>
                <div className={`${styles.statTrend} ${stat.isPositive ? styles.trendPositive : styles.trendNegative}`}>
                  <span className={styles.trendArrow}>
                    {stat.isPositive ? '↑' : '↓'}
                  </span>
                  <span className={styles.trendValue}>
                    {Math.abs(stat.trend)}%
                  </span>
                  <span className={styles.trendLabel}>vs last month</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className={styles.chartsGrid}>
          {/* Revenue Chart */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>Revenue Overview</h3>
              <span className={styles.chartSubtitle}>Last 6 months (UGX Millions)</span>
            </div>
            <div className={styles.chartContainer}>
              <div className={styles.barChart}>
                {revenueData.map((data, index) => (
                  <div key={index} className={styles.barWrapper}>
                    <div className={styles.barColumn}>
                      <div 
                        className={styles.bar}
                        style={{ height: `${(data.value / maxRevenue) * 100}%` }}
                      >
                        <span className={styles.barValue}>{data.value}M</span>
                      </div>
                    </div>
                    <span className={styles.barLabel}>{data.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* User Growth Chart */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>User Growth</h3>
              <span className={styles.chartSubtitle}>Total users over time</span>
            </div>
            <div className={styles.chartContainer}>
              <div className={styles.lineChart}>
                <svg className={styles.lineChartSvg} viewBox="0 0 300 150" preserveAspectRatio="none">
                  <polyline
                    className={styles.lineChartLine}
                    points={userGrowthData.map((d, i) => 
                      `${(i / (userGrowthData.length - 1)) * 300},${150 - (d.value / maxUsers) * 130}`
                    ).join(' ')}
                  />
                  {userGrowthData.map((d, i) => (
                    <circle
                      key={i}
                      className={styles.lineChartDot}
                      cx={(i / (userGrowthData.length - 1)) * 300}
                      cy={150 - (d.value / maxUsers) * 130}
                      r="4"
                    />
                  ))}
                </svg>
                <div className={styles.lineChartLabels}>
                  {userGrowthData.map((data, index) => (
                    <div key={index} className={styles.lineChartLabel}>
                      <span className={styles.labelMonth}>{data.month}</span>
                      <span className={styles.labelValue}>{data.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className={styles.quickActionsSection}>
          <h3 className={styles.sectionTitle}>Quick Actions</h3>
          <div className={styles.quickActionsGrid}>
            {quickActions.map((action, index) => (
              <button key={index} className={styles.actionButton}>
                <div className={styles.actionIcon}>
                  {renderIcon(action.icon)}
                </div>
                <span className={styles.actionLabel}>{action.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SuperAdminDashboard;
