import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Mail, Lock, Recycle, Sparkles } from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await login(data.email, data.password);
      if (result.success) {
        // Route users based on their role
        const userRole = result.user?.role || '';
        
        if (userRole === 'ADMIN' || userRole === 'ROLE_ADMIN') {
          navigate('/admin');
        } else if (userRole === 'PICKUP_PERSON' || userRole === 'ROLE_PICKUP_PERSON') {
          navigate('/pickup-dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 flex flex-col justify-center py-6 px-4 sm:py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Gradient Orbs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/20 to-secondary-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-secondary-400/20 to-accent-400/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-accent-400/10 to-primary-400/10 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/10 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`
            }}
          ></div>
        ))}
      </div>

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="relative p-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-br from-primary-400/20 to-secondary-400/20 rounded-2xl"></div>
            <Recycle className="relative h-8 w-8 text-white drop-shadow-lg animate-pulse" />
          </div>
        </div>
        
        <h2 className="mt-6 text-center text-3xl sm:text-4xl font-black text-white">
          <span className="bg-gradient-to-r from-white via-green-100 to-white bg-clip-text text-transparent">
            Welcome Back! 👋
          </span>
        </h2>
        
        <p className="mt-3 text-center text-lg text-white/80">
          Sign in to continue your eco-journey
        </p>
        
        <div className="mt-4 flex justify-center">
          <Link
            to="/register"
            className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-medium hover:bg-white/20 transition-all duration-300 shadow-lg"
          >
            <Sparkles className="h-4 w-4 mr-2 animate-pulse" />
            New here? Create account
          </Link>
        </div>
      </div>

      <div className="relative z-10 mt-8 mx-auto w-full max-w-md px-4 sm:px-0">
        <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8">
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl"></div>
          <form className="relative space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white/90 mb-2">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Mail className="h-5 w-5 text-green-400 drop-shadow-lg" />
                </div>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[a-zA-Z0-9._%+-]+@gmail\.com$/i,
                      message: 'Please enter a valid Gmail address (e.g., user@gmail.com)'
                    },
                    validate: {
                      noSpaces: value => !/\s/.test(value) || 'Email cannot contain spaces',
                      lowercase: value => value === value.toLowerCase() || 'Email should be in lowercase',
                      gmailOnly: value => value.toLowerCase().endsWith('@gmail.com') || 'Only Gmail addresses are allowed'
                    }
                  })}
                  type="email"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
                  placeholder="Enter your Gmail address (e.g., user@gmail.com)"
                />
              </div>
              {errors.email && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.email.message}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white/90 mb-2">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                  <Lock className="h-5 w-5 text-green-400 drop-shadow-lg" />
                </div>
                <input
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 8,
                      message: 'Password must be at least 8 characters long'
                    },
                    validate: {
                      hasUpperCase: value => /[A-Z]/.test(value) || 'Password must contain at least one uppercase letter',
                      hasLowerCase: value => /[a-z]/.test(value) || 'Password must contain at least one lowercase letter',
                      hasNumber: value => /\d/.test(value) || 'Password must contain at least one number',
                      hasSpecialChar: value => /[!@#$%^&*(),.?":{}|<>]/.test(value) || 'Password must contain at least one special character (!@#$%^&*)'
                    }
                  })}
                  type={showPassword ? 'text' : 'password'}
                  className="w-full pl-12 pr-12 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-4 flex items-center z-10"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-green-400 drop-shadow-lg hover:text-green-300 transition-colors" />
                  ) : (
                    <Eye className="h-5 w-5 text-green-400 drop-shadow-lg hover:text-green-300 transition-colors" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.password.message}</p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary-400 focus:ring-primary-400 bg-white/10 border-white/30 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-white/80">
                  Remember me
                </label>
              </div>

              <div className="text-sm">
                <a href="#" className="font-medium text-white/70 hover:text-white/90 transition-colors">
                  Forgot your password?
                </a>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full bg-gradient-to-r from-white to-green-50 text-primary-800 hover:from-green-50 hover:to-white font-bold py-4 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 flex justify-center items-center overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                {loading ? (
                  <>
                    <LoadingSpinner />
                    <span className="ml-2">Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                  </>
                )}
              </button>
            </div>

            {/* Sign Up Button */}
            <div className="mt-4">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-neutral-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-neutral-500">or</span>
                </div>
              </div>
              <div className="mt-4">
                <Link
                  to="/register"
                  className="w-full flex justify-center items-center px-4 py-3 border border-primary-300 rounded-lg text-sm font-medium text-primary-700 bg-white hover:bg-primary-50 hover:border-primary-400 transition-all duration-200 shadow-sm hover:shadow-md group"
                >
                  <Sparkles className="h-4 w-4 mr-2 group-hover:text-primary-600 transition-colors" />
                  Create New Account
                </Link>
              </div>
            </div>
          </form>

          <div className="mt-6 pt-6 border-t border-neutral-200">
            <div className="text-xs text-neutral-500 text-center bg-neutral-50 p-3 rounded-lg">
              By signing in, you agree to our{' '}
              <span className="text-primary-700 font-medium">Terms of Service</span> and{' '}
              <span className="text-primary-700 font-medium">Privacy Policy</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;