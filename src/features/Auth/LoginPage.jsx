import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthLayout from './AuthLayout';
import LoginForm from './LoginForm';
import useAuth from '../../hooks/useAuth.jsx';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (formData) => {
    setLoading(true);
    setError('');

    try {
      const user = await login(formData.email, formData.password);
      
      // Role-based redirect
      switch (user.role) {
        case 'superadmin':
          navigate('/superadmin/dashboard');
          break;
        case 'admin':
          navigate('/admin/dashboard');
          break;
        case 'staff':
          if (user.staffType === 'coordinator') {
            navigate('/coordinator/dashboard');
          } else if (user.staffType === 'support') {
            navigate('/support/dashboard');
          } else if (user.staffType === 'delivery') {
            navigate('/delivery/dashboard');
          } else {
            navigate('/staff/dashboard');
          }
          break;
        case 'seller':
          navigate('/seller/dashboard');
          break;
        case 'customer':
          navigate('/customer/home');
          break;
        default:
          navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Failed to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <LoginForm 
        onSubmit={handleLogin} 
        loading={loading} 
        error={error}
      />
    </AuthLayout>
  );
};

export default LoginPage;
