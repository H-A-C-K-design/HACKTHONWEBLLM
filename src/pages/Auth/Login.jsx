import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { loginSchema } from '../../utils/validators';
import { loginUser, getAuthErrorMessage } from '../../firebase/auth';
import { useAuth } from '../../context/AuthContext';
import AnimatedBackground from '../../components/AnimatedBackground';
import Logo from '../../components/Logo';
import GoldButton from '../../components/GoldButton';
import Robot3D from '../../components/Robot3D';
import GoogleAuthButton from './GoogleAuthButton';
import './Auth.css';

export default function Login() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const loggedUser = await loginUser(data.email, data.password);
      if (!loggedUser?.emailVerified) {
        toast('Welcome back! Please verify your email via the link sent to your inbox.', {
          icon: '✉️',
          duration: 6000,
        });
      } else {
        toast.success('Welcome back to HEXONA-LLM!');
      }
      navigate('/dashboard');
    } catch (err) {
      console.error('Login Error:', err);
      toast.error(getAuthErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <AnimatedBackground variant="auth" />

      <div className="auth-container">
        {/* Left: branding */}
        <div className="auth-branding">
          <Logo variant="full" size={120} />
          <h2 className="auth-branding-title">Welcome Back</h2>
          <p className="auth-branding-tagline">Build. Prompt. Dominate.</p>
          <div style={{ width: '100%', maxWidth: '380px', height: '380px', marginTop: '10px' }}>
            <Robot3D size="auth" />
          </div>
        </div>

        {/* Right: form */}
        <motion.div
          className="auth-form-card glass-panel"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Link to="/" className="auth-back-home">
            ← Back to Home
          </Link>
          <h1 className="auth-title">Access Portal</h1>
          <p className="auth-subtitle">Sign in to manage your team and submissions</p>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label className="input-label">Email</label>
              <input
                {...register('email')}
                type="email"
                className={`input-field ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                autoComplete="email"
              />
              {errors.email && <span className="error-message">{errors.email.message}</span>}
            </div>

            <div className="form-group">
              <label className="input-label">Password</label>
              <input
                {...register('password')}
                type="password"
                className={`input-field ${errors.password ? 'input-error' : ''}`}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              {errors.password && <span className="error-message">{errors.password.message}</span>}
            </div>

            <div className="auth-options">
              <label className="auth-remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <Link to="/forgot-password" className="auth-forgot">
                Forgot password?
              </Link>
            </div>

            <GoldButton type="submit" fullWidth loading={loading} size="lg">
              Sign In
            </GoldButton>
          </form>

          <GoogleAuthButton disabled={loading} label="Continue with Google" />

          <p className="auth-footer-text">
            Don't have an account? <Link to="/register">Register now</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
