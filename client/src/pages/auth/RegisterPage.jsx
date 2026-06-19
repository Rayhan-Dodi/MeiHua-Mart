import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, Building2, User } from 'lucide-react';
import { registerUser, selectAuthLoading } from '../../store/authSlice';
import { registerSchema } from '../../utils/validators';
import { clsx } from 'clsx';

const COUNTRIES = [
  ['BD','🇧🇩 Bangladesh'],['CN','🇨🇳 China'],['IN','🇮🇳 India'],['AE','🇦🇪 UAE'],
  ['SA','🇸🇦 Saudi Arabia'],['US','🇺🇸 United States'],['GB','🇬🇧 United Kingdom'],
  ['DE','🇩🇪 Germany'],['PK','🇵🇰 Pakistan'],['VN','🇻🇳 Vietnam'],
];

export default function RegisterPage() {
  const { t }    = useTranslation();
  const dispatch = useDispatch();
  const loading  = useSelector(selectAuthLoading);
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get('role') || 'buyer');
  const [showPw, setShowPw] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    resolver: yupResolver(registerSchema),
    defaultValues: { role },
  });

  const handleRoleChange = (r) => { setRole(r); setValue('role', r); };
  const onSubmit = (data) => dispatch(registerUser(data));

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-brand-red to-brand-gold rounded-2xl flex items-center justify-center text-white font-black text-xl mx-auto mb-3">M</div>
          <h1 className="text-xl font-bold text-[#E6EDF3]">Create your account</h1>
          <p className="text-muted text-sm mt-1">Join 12,000+ businesses on MeiHua Mart</p>
        </div>

        {/* Role selector */}
        <div className="flex gap-2 mb-5 bg-brand-dark3 p-1 rounded-xl">
          {[['buyer','buyer','🛒 I want to Buy'],['supplier','supplier','🏭 I want to Sell']].map(([val,,label]) => (
            <button key={val} type="button" onClick={() => handleRoleChange(val)}
              className={clsx('flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-1.5',
                role === val ? 'bg-brand-dark2 text-[#E6EDF3] shadow' : 'text-muted hover:text-[#E6EDF3]')}>
              {label}
            </button>
          ))}
        </div>

        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <input type="hidden" {...register('role')} value={role}/>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">{t('auth.firstName')}</label>
                <input {...register('firstName')} placeholder="John" className={`input ${errors.firstName?'input-error':''}`}/>
                {errors.firstName && <p className="error-msg">{errors.firstName.message}</p>}
              </div>
              <div>
                <label className="label">{t('auth.lastName')}</label>
                <input {...register('lastName')} placeholder="Smith" className={`input ${errors.lastName?'input-error':''}`}/>
                {errors.lastName && <p className="error-msg">{errors.lastName.message}</p>}
              </div>
            </div>

            <div>
              <label className="label">{t('auth.company')}</label>
              <div className="relative">
                <Building2 size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
                <input {...register('company')} placeholder="Your Company Ltd." className={`input pl-9 ${errors.company?'input-error':''}`}/>
              </div>
              {errors.company && <p className="error-msg">{errors.company.message}</p>}
            </div>

            <div>
              <label className="label">{t('auth.email')}</label>
              <input {...register('email')} type="email" placeholder="you@company.com" className={`input ${errors.email?'input-error':''}`}/>
              {errors.email && <p className="error-msg">{errors.email.message}</p>}
            </div>

            <div>
              <label className="label">{t('auth.country')}</label>
              <select {...register('country')} className={`input ${errors.country?'input-error':''}`}>
                <option value="">Select country…</option>
                {COUNTRIES.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
              </select>
              {errors.country && <p className="error-msg">{errors.country.message}</p>}
            </div>

            <div>
              <label className="label">{t('auth.password')}</label>
              <div className="relative">
                <input {...register('password')} type={showPw?'text':'password'} placeholder="Min. 8 characters"
                  className={`input pr-10 ${errors.password?'input-error':''}`}/>
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-[#E6EDF3]">
                  {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                </button>
              </div>
              {errors.password && <p className="error-msg">{errors.password.message}</p>}
            </div>

            <div>
              <label className="label">{t('auth.confirmPassword')}</label>
              <input {...register('confirmPassword')} type={showPw?'text':'password'} placeholder="Repeat password"
                className={`input ${errors.confirmPassword?'input-error':''}`}/>
              {errors.confirmPassword && <p className="error-msg">{errors.confirmPassword.message}</p>}
            </div>

            <p className="text-[11px] text-muted">
              By registering you agree to our{' '}
              <Link to="/terms" className="text-brand-gold hover:underline">Terms of Service</Link> and{' '}
              <Link to="/privacy" className="text-brand-gold hover:underline">Privacy Policy</Link>.
            </p>

            <button type="submit" disabled={loading}
              className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
              {loading
                ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Creating account…</>
                : <><User size={15}/> {t('auth.register')}</>}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-muted mt-4">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="text-brand-gold hover:text-yellow-400 font-medium transition-colors">
            {t('auth.login')}
          </Link>
        </p>
      </div>
    </div>
  );
}
