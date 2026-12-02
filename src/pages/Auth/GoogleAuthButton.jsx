import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { signInWithGoogle, getAuthErrorMessage } from '../../firebase/auth';

/**
 * Shared Google OAuth Sign-In divider and button for Login & Register pages.
 */
export default function GoogleAuthButton({ disabled = false, label = 'Continue with Google' }) {
  const navigate = useNavigate();
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      await signInWithGoogle();
      toast.success('Signed in with Google!');
      navigate('/dashboard');
    } catch (err) {
      console.error('Google Sign-In Error:', err);
      toast.error(getAuthErrorMessage(err));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <>
      <div className="auth-divider" aria-hidden="true">
        <span>or</span>
      </div>

      <button
        type="button"
        className="auth-google-btn"
        onClick={handleGoogleSignIn}
        disabled={disabled || googleLoading}
      >
        <svg className="auth-google-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6.01-2.19-7-5.14H.98v3.14C3.05 21.3 7.21 24 12 24z"
          />
          <path
            fill="#FBBC05"
            d="M5 14.03c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.17H.98C.35 7.42 0 8.83 0 11.67s.35 4.25.98 5.5l4.02-3.14z"
          />
          <path
            fill="#EA4335"
            d="M12 4.83c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.7.98 6.17L5 9.31c.99-2.95 3.75-4.48 7-4.48z"
          />
        </svg>
        <span>{googleLoading ? 'Connecting to Google...' : label}</span>
      </button>
    </>
  );
}
