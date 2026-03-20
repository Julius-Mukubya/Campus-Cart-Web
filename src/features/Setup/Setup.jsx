import React from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import CategorySetup from '../../components/CategorySetup';
import styles from './Setup.module.css';

const Setup = () => {
  return (
    <DashboardLayout pageTitle="Database Setup">
      <div className={styles.container}>
        <div className={styles.header}>
          <h1>Database Setup</h1>
          <p>Initialize your database with default categories and data</p>
        </div>

        <div className={styles.content}>
          <CategorySetup />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Setup;