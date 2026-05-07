import React, { useState } from 'react';
import { User, Lock, Eye, EyeOff, Stethoscope } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginProps {
  onLogin: (user: { email: string; role: 'patient' | 'doctor' }) => void;
  onRegisterClick: () => void;
}

export default function Login({ onLogin, onRegisterClick }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });

      const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLogin(data.user);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pastel-bg-main flex items-center justify-center p-4 light-blue-overlay">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md pastel-card p-8 shadow-2xl border border-sky-blue/20"
      >
        {/* Logo and Header */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, duration: 0.5, type: "spring" }}
            className="w-20 h-20 bg-gradient-to-br from-sky-blue via-mint to-sky-blue rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"
          >
            <Stethoscope className="w-10 h-10 text-white" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-bold pastel-heading mb-2 bg-gradient-to-r from-sky-blue to-mint bg-clip-text text-transparent"
          >
            Health Nova
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="pastel-subheading text-lg"
          >
            Your Telemedicine Portal
          </motion.p>
        </div>

        {/* Role Selection */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <label className="block pastel-subheading text-sm font-medium mb-3">I am a:</label>
          <div className="flex gap-4">
            <motion.button
              type="button"
              onClick={() => setRole('patient')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex-1 p-4 rounded-xl border-2 transition-all duration-300 ${
                role === 'patient' 
                  ? 'border-sky-blue bg-gradient-to-br from-sky-blue/20 to-mint/20 text-navy shadow-lg' 
                  : 'border-cloud bg-white/70 text-stone hover:border-sky-blue/50 hover:bg-white/90'
              }`}
            >
              <User className="w-6 h-6 mx-auto mb-2" />
              <span className="text-sm font-medium">Patient</span>
            </motion.button>
            <motion.button
              type="button"
              onClick={() => setRole('doctor')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`flex-1 p-4 rounded-xl border-2 transition-all duration-300 ${
                role === 'doctor' 
                  ? 'border-rose bg-gradient-to-br from-rose/20 to-coral/20 text-burgundy shadow-lg' 
                  : 'border-cloud bg-white/70 text-stone hover:border-rose/50 hover:bg-white/90'
              }`}
            >
              <Stethoscope className="w-6 h-6 mx-auto mb-2" />
              <span className="text-sm font-medium">Doctor</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Login Form */}
        <motion.form 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          onSubmit={handleSubmit} 
          className="space-y-5"
        >
          {/* Email Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 }}
          >
            <label className="block pastel-subheading text-sm font-medium mb-2">
              Email Address
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-stone" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full pl-12 pr-4 py-4 pastel-input rounded-xl transition-all duration-300 focus:pl-14 hover:shadow-md"
                required
              />
            </div>
          </motion.div>

          {/* Password Input */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 }}
          >
            <label className="block pastel-subheading text-sm font-medium mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-stone" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-12 pr-14 py-4 pastel-input rounded-xl transition-all duration-300 focus:pl-14 hover:shadow-md"
                required
              />
              <motion.button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-stone hover:text-navy transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </motion.button>
            </div>
          </motion.div>

          {/* Error Message */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="pastel-error-message"
            >
              {error}
            </motion.div>
          )}

          {/* Login Button */}
          <motion.button
            type="submit"
            disabled={isLoading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full pastel-button-primary py-4 font-semibold disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Signing in...
              </span>
            ) : (
              'Sign In'
            )}
          </motion.button>
        </motion.form>

        {/* Register Link */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-6 text-center"
        >
          <p className="pastel-body">
            Don't have an account?{' '}
            <motion.button
              onClick={onRegisterClick}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="pastel-text-accent font-medium hover:underline transition-all inline-block"
            >
              Create Account
            </motion.button>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
