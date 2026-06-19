import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Eye, EyeOff, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import { resetPasswordSchema } from '../../utils/validators';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const { token }     = useParams();
  const navigate      = useNavigate();
  const [done, setDone]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw]   = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(resetPasswordSchema),
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await api.post(`/auth/reset-password/${token}`, { password: data.password });
      setDone(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid or expired reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-brand-red to-brand-gold rounded-2xl flex items-center justify-center text-white font-black text-xl mx-auto mb-3">M</div>
          <h1 className="text-xl font-bold text-[#E6EDF3]">Set new password</h1>
          <p className="text-muted text-sm mt-1">Choose a strong password for your account</p>
        </div>
        <div className="card">
          {done ? (
            <div className="text-center py-6">
              <CheckCircle size={48} className="text-teal-400 mx-auto mb-3"/>
              <h2 className="font-semibold text-[#E6EDF3] mb-1">Password reset!</h2>
              <p className="text-sm text-muted">Redirecting to login…</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">New Password</label>
                <div className="relative">
                  <input {...register('password')} type={showPw ? 'text' : 'password'} placeholder="Min. 8 characters"
                    className={`input pr-10 ${errors.password ? 'input-error' : ''}`}/>
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-[#E6EDF3]">
                    {showPw ? <EyeOff size={15}/> : <Eye size={15}/>}
                  </button>
                </div>
                {errors.password && <p className="error-msg">{errors.password.message}</p>}
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input {...register('confirmPassword')} type={showPw ? 'text' : 'password'} placeholder="Repeat password"
                  className={`input ${errors.confirmPassword ? 'input-error' : ''}`}/>
                {errors.confirmPassword && <p className="error-msg">{errors.confirmPassword.message}</p>}
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full py-2.5 flex items-center justify-center gap-2">
                {loading ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> Resetting…</> : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
