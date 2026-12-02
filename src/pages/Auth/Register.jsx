import { useState } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { registerSchema } from '../../utils/validators';
import { registerUser, getAuthErrorMessage } from '../../firebase/auth';
import { useAuth } from '../../context/AuthContext';
import AnimatedBackground from '../../components/AnimatedBackground';
import Logo from '../../components/Logo';
import GoldButton from '../../components/GoldButton';
import Robot3D from '../../components/Robot3D';
import GoogleAuthButton from './GoogleAuthButton';
import './Auth.css';

export default function Register() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
  });

  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser(data);
      toast.success(
        `Account created! A verification link was sent to ${data.email}. Please verify your email.`,
        { duration: 7000 }
      );
      navigate('/dashboard');
    } catch (err) {
      console.error('Registration Error:', err);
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
          <h2 className="auth-branding-title">Join the Future of AI</h2>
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
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Register to participate in HEXONA-LLM</p>

          <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
            <div className="form-group">
              <label className="input-label">Full Name</label>
              <input {...register('name')} className={`input-field ${errors.name ? 'input-error' : ''}`} placeholder="Your full name" />
              {errors.name && <span className="error-message">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label className="input-label">Email</label>
              <input {...register('email')} type="email" className={`input-field ${errors.email ? 'input-error' : ''}`} placeholder="you@example.com" />
              {errors.email && <span className="error-message">{errors.email.message}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="input-label">Phone</label>
                <input {...register('phone')} className={`input-field ${errors.phone ? 'input-error' : ''}`} placeholder="+91 9876543210" />
                {errors.phone && <span className="error-message">{errors.phone.message}</span>}
              </div>
              <div className="form-group">
                <label className="input-label">Year of Study</label>
                <select {...register('year')} className={`input-field ${errors.year ? 'input-error' : ''}`}>
                  <option value="">Select year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="PG">PG</option>
                  <option value="Other">Other</option>
                </select>
                {errors.year && <span className="error-message">{errors.year.message}</span>}
              </div>
            </div>

            <div className="form-group">
              <label className="input-label">College / Institute</label>
              <input {...register('college')} className={`input-field ${errors.college ? 'input-error' : ''}`} placeholder="Your college name" />
              {errors.college && <span className="error-message">{errors.college.message}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="input-label">Password</label>
                <input {...register('password')} type="password" className={`input-field ${errors.password ? 'input-error' : ''}`} placeholder="Min 6 characters" />
                {errors.password && <span className="error-message">{errors.password.message}</span>}
              </div>
              <div className="form-group">
                <label className="input-label">Confirm Password</label>
                <input {...register('confirmPassword')} type="password" className={`input-field ${errors.confirmPassword ? 'input-error' : ''}`} placeholder="Repeat password" />
                {errors.confirmPassword && <span className="error-message">{errors.confirmPassword.message}</span>}
              </div>
            </div>

            <GoldButton type="submit" fullWidth loading={loading} size="lg">
              Register
            </GoldButton>
          </form>

          <GoogleAuthButton disabled={loading} label="Sign up with Google" />

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
