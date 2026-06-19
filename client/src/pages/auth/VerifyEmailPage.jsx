import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';
import api from '../../services/api';

export default function VerifyEmailPage() {
  const { token } = useParams();
  const [state, setState] = useState('loading'); // loading | success | error

  useEffect(() => {
    api.get(`/auth/verify-email/${token}`)
      .then(() => setState('success'))
      .catch(() => setState('error'));
  }, [token]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4">
      <div className="text-center max-w-sm">
        {state === 'loading' && (
          <>
            <div className="w-12 h-12 border-3 border-brand-dark3 border-t-brand-red rounded-full animate-spin mx-auto mb-4"/>
            <p className="text-muted">Verifying your email…</p>
          </>
        )}
        {state === 'success' && (
          <>
            <CheckCircle size={56} className="text-teal-400 mx-auto mb-4"/>
            <h1 className="text-xl font-bold text-[#E6EDF3] mb-2">Email Verified!</h1>
            <p className="text-muted text-sm mb-6">Your email has been confirmed. You can now access all features.</p>
            <Link to="/buyer/dashboard" className="btn-primary btn-lg">Go to Dashboard</Link>
          </>
        )}
        {state === 'error' && (
          <>
            <XCircle size={56} className="text-brand-red mx-auto mb-4"/>
            <h1 className="text-xl font-bold text-[#E6EDF3] mb-2">Verification Failed</h1>
            <p className="text-muted text-sm mb-6">The link may have expired. Please request a new verification email from your account settings.</p>
            <Link to="/login" className="btn-outline btn-lg">Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}
