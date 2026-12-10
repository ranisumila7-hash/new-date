import React, { useState, useEffect } from 'react';

const AdminDashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    totalUsers: 0,
    activeSubscriptions: 0,
    totalRevenue: 0,
    dailyTransactions: 0,
    reportedProfiles: 0,
    pendingVerifications: 0,
  });

  const [transactions, setTransactions] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchTransactions();
    fetchReports();
  }, []);

  const fetchDashboardData = async () => {
    try {
      // In production, fetch from your backend
      setDashboardData({
        totalUsers: 1250,
        activeSubscriptions: 342,
        totalRevenue: 450000,
        dailyTransactions: 85,
        reportedProfiles: 12,
        pendingVerifications: 23,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      // Mock data - in production fetch from API
      setTransactions([
        {
          id: 'trans1',
          userId: 'user1',
          amount: 1414.82,
          type: 'subscription',
          status: 'success',
          date: new Date().toISOString(),
          paymentMethod: 'razorpay',
        },
        {
          id: 'trans2',
          userId: 'user2',
          amount: 352.82,
          type: 'coin_purchase',
          status: 'success',
          date: new Date(Date.now() - 86400000).toISOString(),
          paymentMethod: 'razorpay',
        },
      ]);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const fetchReports = async () => {
    try {
      // Mock data - in production fetch from API
      setReports([
        {
          id: 'report1',
          reportedUserId: 'user5',
          reason: 'Fake profile',
          status: 'pending',
          date: new Date().toISOString(),
        },
        {
          id: 'report2',
          reportedUserId: 'user6',
          reason: 'Harassment',
          status: 'investigating',
          date: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  if (loading) {
    return <div style={styles.loading}>Loading dashboard...</div>;
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.title}>SoulBond Admin Dashboard</h1>
        <p style={styles.subtitle}>Revenue & User Management</p>
      </div>

      {/* KPI Cards */}
      <div style={styles.kpiContainer}>
        <KPICard
          title="Total Users"
          value={dashboardData.totalUsers}
          icon="👥"
          trend="+12% this week"
        />
        <KPICard
          title="Active Subscriptions"
          value={dashboardData.activeSubscriptions}
          icon="⭐"
          trend="+8% this week"
        />
        <KPICard
          title="Total Revenue"
          value={`₹${dashboardData.totalRevenue.toLocaleString()}`}
          icon="💰"
          trend="+25% this month"
        />
        <KPICard
          title="Daily Transactions"
          value={dashboardData.dailyTransactions}
          icon="📊"
          trend="+5% vs yesterday"
        />
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Transactions */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Recent Transactions</h2>
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <div style={styles.th}>Transaction ID</div>
              <div style={styles.th}>User ID</div>
              <div style={styles.th}>Amount (₹)</div>
              <div style={styles.th}>Type</div>
              <div style={styles.th}>Status</div>
              <div style={styles.th}>Date</div>
            </div>
            {transactions.map((trans) => (
              <div key={trans.id} style={styles.tableRow}>
                <div style={styles.td}>{trans.id}</div>
                <div style={styles.td}>{trans.userId}</div>
                <div style={styles.td}>{trans.amount.toFixed(2)}</div>
                <div style={styles.td}>
                  <span style={styles.badge}>{trans.type}</span>
                </div>
                <div style={styles.td}>
                  <span style={{ ...styles.badge, backgroundColor: '#00B894' }}>
                    {trans.status}
                  </span>
                </div>
                <div style={styles.td}>
                  {new Date(trans.date).toLocaleDateString('en-IN')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reports */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>User Reports</h2>
          <div style={styles.table}>
            <div style={styles.tableHeader}>
              <div style={styles.th}>Report ID</div>
              <div style={styles.th}>Reported User</div>
              <div style={styles.th}>Reason</div>
              <div style={styles.th}>Status</div>
              <div style={styles.th}>Date</div>
              <div style={styles.th}>Action</div>
            </div>
            {reports.map((report) => (
              <div key={report.id} style={styles.tableRow}>
                <div style={styles.td}>{report.id}</div>
                <div style={styles.td}>{report.reportedUserId}</div>
                <div style={styles.td}>{report.reason}</div>
                <div style={styles.td}>
                  <span
                    style={{
                      ...styles.badge,
                      backgroundColor:
                        report.status === 'pending'
                          ? '#FDCB6E'
                          : report.status === 'investigating'
                          ? '#F39C12'
                          : '#00B894',
                    }}
                  >
                    {report.status}
                  </span>
                </div>
                <div style={styles.td}>
                  {new Date(report.date).toLocaleDateString('en-IN')}
                </div>
                <div style={styles.td}>
                  <button style={styles.actionButton}>Review</button>
                  <button style={{ ...styles.actionButton, backgroundColor: '#E74C3C' }}>
                    Ban
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Settings Section */}
      <div style={styles.settingsSection}>
        <h2 style={styles.sectionTitle}>Manage Pricing</h2>
        <div style={styles.settingsGrid}>
          <div style={styles.settingItem}>
            <label style={styles.label}>SoulBond Gold (1 Month): ₹</label>
            <input type="number" defaultValue="499" style={styles.input} />
            <button style={styles.saveButton}>Update</button>
          </div>
          <div style={styles.settingItem}>
            <label style={styles.label}>SoulBond Gold (3 Months): ₹</label>
            <input type="number" defaultValue="1199" style={styles.input} />
            <button style={styles.saveButton}>Update</button>
          </div>
          <div style={styles.settingItem}>
            <label style={styles.label}>SoulBond Platinum (6 Months): ₹</label>
            <input type="number" defaultValue="1999" style={styles.input} />
            <button style={styles.saveButton}>Update</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const KPICard = ({ title, value, icon, trend }: any) => {
  return (
    <div style={styles.kpiCard}>
      <div style={styles.kpiIcon}>{icon}</div>
      <div style={styles.kpiContent}>
        <div style={styles.kpiTitle}>{title}</div>
        <div style={styles.kpiValue}>{value}</div>
        <div style={styles.kpiTrend}>{trend}</div>
      </div>
    </div>
  );
};

const styles: any = {
  container: {
    padding: '20px',
    backgroundColor: '#F5A6BA20',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif',
  },
  header: {
    marginBottom: '30px',
  },
  title: {
    fontSize: '32px',
    fontWeight: 'bold',
    color: '#D4596B',
    margin: '0',
  },
  subtitle: {
    fontSize: '14px',
    color: '#636E72',
    margin: '5px 0 0 0',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '18px',
    color: '#636E72',
  },
  kpiContainer: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '30px',
  },
  kpiCard: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    display: 'flex',
    gap: '15px',
  },
  kpiIcon: {
    fontSize: '32px',
  },
  kpiContent: {
    flex: 1,
  },
  kpiTitle: {
    fontSize: '12px',
    color: '#636E72',
    textTransform: 'uppercase',
  },
  kpiValue: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: '#2D3436',
    marginTop: '5px',
  },
  kpiTrend: {
    fontSize: '12px',
    color: '#00B894',
    marginTop: '5px',
  },
  mainContent: {
    display: 'grid',
    gap: '30px',
    marginBottom: '30px',
  },
  section: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  sectionTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: '15px',
    margin: '0',
  },
  table: {
    overflowX: 'auto',
  },
  tableHeader: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    backgroundColor: '#F9F5F3',
    padding: '12px',
    borderRadius: '8px 8px 0 0',
    fontWeight: 'bold',
    color: '#2D3436',
    fontSize: '12px',
  },
  th: {
    padding: '8px',
  },
  tableRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    borderBottom: '1px solid #DFE6E9',
    padding: '12px',
    alignItems: 'center',
  },
  td: {
    padding: '8px',
    fontSize: '14px',
    color: '#2D3436',
  },
  badge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '4px',
    backgroundColor: '#D4596B',
    color: 'white',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  actionButton: {
    padding: '6px 12px',
    marginRight: '5px',
    backgroundColor: '#D4596B',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: 'bold',
  },
  settingsSection: {
    backgroundColor: 'white',
    padding: '20px',
    borderRadius: '12px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  },
  settingsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
  },
  settingItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#2D3436',
    marginBottom: '5px',
  },
  input: {
    padding: '8px',
    border: '1px solid #DFE6E9',
    borderRadius: '4px',
    fontSize: '14px',
    marginBottom: '10px',
  },
  saveButton: {
    padding: '10px',
    backgroundColor: '#D4596B',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontWeight: 'bold',
  },
};

export default AdminDashboard;
