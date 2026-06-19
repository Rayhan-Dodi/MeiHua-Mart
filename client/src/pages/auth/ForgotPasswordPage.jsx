import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { forgotPasswordSchema } from '../../utils/validators';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, getValues, formState: { errors } } = useForm({
    resolver: yupResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', data);
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-brand-red to-brand-gold rounded-2xl flex items-center justify-center text-white font-black text-xl mx-auto mb-3">M</div>
          <h1 className="text-xl font-bold text-[#E6EDF3]">Forgot your password?</h1>
          <p className="text-muted text-sm mt-1">We'll send a reset link to your email</p>
        </div>

        <div className="card">
          {sent ? (
            <div className="text-center py-4">
              <CheckCircle size={48} className="text-teal-400 mx-auto mb-4"/>
              <h2 className="font-semibold text-[#E6EDF3] mb-2">Check your inbox</h2>
              <p className="text-sm text-muted mb-4">
                We've sent a reset link to <span className="text-brand-gold">{getValues('email')}</span>.
                The link expires in 1 hour.
              </p>
              <Link to="/login" className="btn-primary btn-sm">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"/>
                  <input {...register('email')} type="email" placeholder="you@company.com"
                    className={`input pl-9 ${errors.email ? 'input-error' : ''}`}/>
                </div>
                {errors.email && <p className="error-msg">{errors.email.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Sending…</> : <>Send Reset Link</>}
              </button>
            </form>
          )}
        </div>

        <Link to="/login" className="flex items-center justify-center gap-1.5 text-sm text-muted hover:text-[#E6EDF3] mt-4 transition-colors">
          <ArrowLeft size={14}/> Back to Login
        </Link>
      </div>
    </div>
  );
}
