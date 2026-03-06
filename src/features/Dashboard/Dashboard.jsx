import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import { getDashboardConfig } from '../../config/dashboardConfig';
import * as Icons from '../../components/Icons';
import styles from './Dashboard.module.css';

const Dashboard = () => {
  const navigate = useNavigate();
  
  // Get user from localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const config = getDashboardConfig(user);

  if (!config) {
    return (
      <DashboardLayout pageTitle="">
        <div>Loading dashboard...</div>
      </DashboardLayout>
    );
  }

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

  const renderIcon = (iconName) => {
    const IconComponent = Icons[iconName];
    return IconComponent ? <IconComponent /> : null;
  };

  const maxRevenue = Math.max(...revenueData.map(d => d.value));
  const maxUsers = Math.max(...userGrowthData.map(d => d.value));

  // Get chart titles based on user role
  const getChartTitles = () => {
    if (user?.role === 'customer') {
      return {
        chart1Title: 'Spending Overview',
        chart1Subtitle: 'Your spending over time (UGX Thousands)',
        chart2Title: 'Order Activity',
        chart2Subtitle: 'Number of orders placed'
      };
    } else if (user?.role === 'seller') {
      return {
        chart1Title: 'Sales Overview',
        chart1Subtitle: 'Your sales over time (UGX Millions)',
        chart2Title: 'Product Performance',
        chart2Subtitle: 'Products sold over time'
      };
    } else if (user?.role === 'staff' && user?.staffType === 'delivery') {
      return {
        chart1Title: 'Delivery Earnings',
        chart1Subtitle: 'Your earnings over time (UGX Thousands)',
        chart2Title: 'Deliveries Completed',
        chart2Subtitle: 'Number of deliveries'
      };
    } else if (user?.role === 'staff' && user?.staffType === 'support') {
      return {
        chart1Title: 'Tickets Resolved',
        chart1Subtitle: 'Support tickets resolved over time',
        chart2Title: 'Response Time Trend',
        chart2Subtitle: 'Average response time (minutes)'
      };
    } else if (user?.role === 'staff' && user?.staffType === 'coordinator') {
      return {
        chart1Title: 'Orders Processed',
        chart1Subtitle: 'Orders processed over time',
        chart2Title: 'Delivery Assignments',
        chart2Subtitle: 'Deliveries assigned per month'
      };
    } else {
      return {
        chart1Title: 'Revenue Overview',
        chart1Subtitle: 'Last 6 months (UGX Millions)',
        chart2Title: 'Activity Trend',
        chart2Subtitle: 'Performance over time'
      };
    }
  };

  const chartTitles = getChartTitles();

  return (
    <DashboardLayout pageTitle="">
      <div className={styles.dashboard}>
        {/* Stats Cards */}
        <div className={styles.statsGrid}>
          {config.stats.map((stat, index) => (
            <div key={index} className={styles.statCard}>
              <div className={styles.statIcon}>
                {renderIcon(stat.icon)}
              </div>
              <div className={styles.statInfo}>
                <div className={styles.statLabel}>{stat.label}</div>
                <div className={styles.statValue}>{stat.value}</div>
                {stat.trend !== undefined && (
                  <div className={`${styles.statTrend} ${stat.isPositive ? styles.trendPositive : styles.trendNegative}`}>
                    <span className={styles.trendArrow}>
                      {stat.isPositive ? '↑' : '↓'}
                    </span>
                    <span className={styles.trendValue}>
                      {Math.abs(stat.trend)}%
                    </span>
                    <span className={styles.trendLabel}>vs last month</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className={styles.chartsGrid}>
          {/* Revenue Chart */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>{chartTitles.chart1Title}</h3>
              <span className={styles.chartSubtitle}>{chartTitles.chart1Subtitle}</span>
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

          {/* Activity Trend Chart */}
          <div className={styles.chartCard}>
            <div className={styles.chartHeader}>
              <h3 className={styles.chartTitle}>{chartTitles.chart2Title}</h3>
              <span className={styles.chartSubtitle}>{chartTitles.chart2Subtitle}</span>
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
            {config.quickActions.map((action, index) => (
              <button 
                key={index} 
                className={styles.actionButton}
                onClick={() => navigate(action.path)}
              >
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

export default Dashboard;
