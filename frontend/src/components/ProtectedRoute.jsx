import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole, user }) => {
  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    // Redirect to their own dashboard if they try to access the wrong one
    return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  }

  return children;
};

export default ProtectedRoute;