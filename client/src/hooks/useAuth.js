import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectUser, selectIsAuth, selectAuthLoading,
  selectUserRole, logoutUser,
} from '../store/authSlice';

export const useAuth = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const user      = useSelector(selectUser);
  const isAuth    = useSelector(selectIsAuth);
  const loading   = useSelector(selectAuthLoading);
  const role      = useSelector(selectUserRole);

  const isBuyer    = role === 'buyer';
  const isSupplier = role === 'supplier';
  const isAdmin    = role === 'admin' || role === 'superadmin';
  const isVerified = user?.verification?.emailVerified;
  const isKYC      = user?.verification?.kycStatus === 'verified';

  const logout = async () => {
    await dispatch(logoutUser());
    navigate('/');
  };

  const requireAuth = (callback) => {
    if (!isAuth) { navigate('/login'); return; }
    callback?.();
  };

  return { user, isAuth, loading, role, isBuyer, isSupplier, isAdmin, isVerified, isKYC, logout, requireAuth };
};
