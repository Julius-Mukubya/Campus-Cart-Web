import AuthLayout from '../../components/AuthLayout';
import SignupForm from './SignupForm';

const SignupPage = () => {
  return (
    <AuthLayout
      title="Create Account"
      subtitle="Join Campus Cart and start shopping"
    >
      <SignupForm />
    </AuthLayout>
  );
};

export default SignupPage;
