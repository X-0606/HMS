import { Navigate } from 'react-router-dom';

const PrivateRoute = ({ children, roleRequired }) => {
  const user = JSON.parse(localStorage.getItem('user'));

  if (!user) return <Navigate to="/" />;
  if (roleRequired && user.role !== roleRequired) {
    return <Navigate to={user.role === 'admin' ? "/admin" : "/student"} />;
  }

  return children;
};

export default PrivateRoute;