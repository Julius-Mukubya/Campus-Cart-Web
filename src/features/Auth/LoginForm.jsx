import React, { useState } from 'react';
import Input from '../../components/Input';
import Button from '../../components/Button';
import ErrorMessage from '../../components/ErrorMessage';
import PasswordInput from './PasswordInput';
import styles from './LoginForm.module.css';

const LoginForm = ({ onSubmit, loading, error }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      {error && <ErrorMessage message={error} severity="error" />}

      <div className={styles.fields}>
        <Input
          label="Email Address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="Enter your email"
          required
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="12" cy="7" r="4" strokeWidth="2"/>
            </svg>
          }
        />

        <PasswordInput
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          required
        />
      </div>

      <Button type="submit" variant="primary" fullWidth loading={loading}>
        SIGN IN
      </Button>

      <div className={styles.forgotPassword}>
        <a href="/forgot-password" className={styles.forgotLink}>
          Forgot your Password?
        </a>
        <a href="/reset" className={styles.resetLink}>
          Reset Here!
        </a>
      </div>

      <div className={styles.signupLink}>
        <p className={styles.signupText}>
          Don't have an account?{' '}
          <a href="/signup" className={styles.link}>
            Sign Up
          </a>
        </p>
      </div>
    </form>
  );
};

export default LoginForm;
