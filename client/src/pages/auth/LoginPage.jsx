import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Lock } from 'lucide-react';
import { useState } from 'react';
import { loginUser, selectAuthLoading, selectIsAuth } from '../../store/authSlice';
import { loginSchema } from '../../utils/validators';

export default function LoginPage() {
  const { t }       = useTranslation();
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const [params]    = useSearchParams();
  const loading     = useSelector(selectAuthLoading);
  const isAuth      = useSelector(selectIsAuth);
  const [showPw, setShowPw] = useState(false);
  const redirect    = params.get('redirect') || '/buyer/dashboard';

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: yupResolver(loginSchema) });

  useEffect(() => { if (isAuth) navigate(redirect, { replace: true }); }, [isAuth]);

  const onSubmit = (data) => dispatch(loginUser(data));

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-brand-red to-brand-gold rounded-2xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-3">M</div>
          <h1 className="text-2xl font-bold text-[#E6EDF3]">Welcome back</h1>
          <p className="text-muted text-sm mt-1">Sign in to MeiHua Mart 美华</p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="label">{t('auth.email')}</label>
              <input {...register('email')} type="email" placeholder="you@company.com"
                className={`input ${errors.email ? 'input-error' : ''}`}/>
              {errors.email && <p className="error-msg">{errors.email.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0">{t('auth.password')}</label>
                <Link to="/forgot-password" className="text-xs text-brand-gold hover:text-yellow-400 transition-colors">
                  {t('auth.forgotPassword')}
                </Link>
              </div>
              <div className="relative">
                <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="••••••••"
                  className={`input pr-10 ${errors.password ? 'input-error' : ''}`}/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-[#E6EDF3] transition-colors">
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
              {errors.password && <p className="error-msg">{errors.password.message}</p>}
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Signing in…</> : <><Lock size={15}/> {t('auth.login')}</>}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 border-t border-border"/>
            <span className="text-xs text-muted">OR</span>
            <div className="flex-1 border-t border-border"/>
          </div>

          {/* Google OAuth placeholder */}
          <button className="btn-ghost w-full py-2.5 flex items-center justify-center gap-2 text-sm">
            <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Continue with Google
          </button>
        </div>

        <p className="text-center text-sm text-muted mt-4">
          {t('auth.noAccount')}{' '}
          <Link to="/register" className="text-brand-gold hover:text-yellow-400 font-medium transition-colors">
            {t('nav.joinFree')}
          </Link>
        </p>
      </div>
    </div>
  );
}
