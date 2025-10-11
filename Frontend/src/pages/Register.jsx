import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import toast from 'react-hot-toast';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  Phone,
  MapPin,
  Recycle,
  CheckCircle,
  Clock,
  ArrowLeft,
  Shield,
  Sparkles
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import LocationAutocomplete from '../components/LocationAutocomplete';

const Register = () => {
  const [currentStep, setCurrentStep] = useState(1); // 1: Form, 2: OTP, 3: Success
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [formData, setFormData] = useState(null);
  const [otpTimer, setOtpTimer] = useState(0);
  const [canResend, setCanResend] = useState(true);
  const [pickupAddress, setPickupAddress] = useState('');
  const [serverError, setServerError] = useState('');
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset: resetForm
  } = useForm();

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
    reset: resetOtpForm
  } = useForm();

  const password = watch('password');

  // Timer effect for OTP resend
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer(prev => prev - 1);
      }, 1000);
    } else if (otpTimer === 0 && currentStep === 2) {
      setCanResend(true);
    }
    return () => clearInterval(interval);
  }, [otpTimer, currentStep]);

  const onSubmitForm = async (data) => {
    setLoading(true);
    setServerError(''); // Clear any previous server errors
    
    try {
      // Include the selected address in the form data
      const formDataWithAddress = {
        ...data,
        pickupAddress: pickupAddress
      };
      
      console.log('Form data being submitted:', formDataWithAddress);
      
      // Send OTP first
      const otpResult = await authService.sendRegistrationOtp(formDataWithAddress.email, formDataWithAddress.name);
      
      if (otpResult.success) {
        setFormData(formDataWithAddress);
        setCurrentStep(2);
        setOtpTimer(600); // 10 minutes
        setCanResend(false);
        toast.success('OTP sent to your email!');
      } else {
        // Handle specific server errors
        setServerError(otpResult.message || 'Failed to send OTP');
        toast.error(otpResult.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('OTP sending error:', error);
      setServerError('Failed to send OTP. Please try again.');
      toast.error('Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitOtp = async (data) => {
    setOtpLoading(true);
    try {
      // Verify OTP
      const verifyResult = await authService.verifyRegistrationOtp(formData.email, data.otpCode);
      
      if (verifyResult.success && verifyResult.verified) {
        // Register user
        const registerResult = await registerUser(formData);
        
        if (registerResult.success) {
          setCurrentStep(3);
          toast.success('Account created successfully!');
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        } else {
          toast.error(registerResult.message);
        }
      } else {
        toast.error(verifyResult.message);
      }
    } catch (error) {
      toast.error('Failed to verify OTP. Please try again.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!canResend || !formData) return;
    
    setResendLoading(true);
    try {
      const result = await authService.resendRegistrationOtp(formData.email, formData.name);
      
      if (result.success) {
        setOtpTimer(600); // Reset to 10 minutes
        setCanResend(false);
        resetOtpForm();
        toast.success('OTP resent successfully!');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setResendLoading(false);
    }
  };

  const goBackToForm = () => {
    setCurrentStep(1);
    resetOtpForm();
    setOtpTimer(0);
    setCanResend(true);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Password strength checker
  const getPasswordStrength = (password) => {
    if (!password) return { score: 0, label: '', color: '' };
    
    let score = 0;
    const checks = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };
    
    score = Object.values(checks).filter(Boolean).length;
    
    if (score === 0) return { score, label: '', color: '' };
    if (score <= 2) return { score, label: 'Weak', color: 'text-red-400' };
    if (score <= 3) return { score, label: 'Fair', color: 'text-yellow-400' };
    if (score <= 4) return { score, label: 'Good', color: 'text-blue-400' };
    return { score, label: 'Strong', color: 'text-green-400' };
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
          {currentStep === 1 && (
            <span className="bg-gradient-to-r from-white via-green-100 to-white bg-clip-text text-transparent">
              Join the Revolution! 🌱
            </span>
          )}
          {currentStep === 2 && (
            <span className="bg-gradient-to-r from-white via-blue-100 to-white bg-clip-text text-transparent">
              Verify Your Email 📧
            </span>
          )}
          {currentStep === 3 && (
            <span className="bg-gradient-to-r from-white via-green-100 to-white bg-clip-text text-transparent">
              Welcome Aboard! 🎉
            </span>
          )}
        </h2>
        
        <p className="mt-3 text-center text-lg text-white/80">
          {currentStep === 1 && 'Create your eco-warrior account'}
          {currentStep === 2 && 'Enter the 6-digit code sent to your email'}
          {currentStep === 3 && 'Your journey to sustainability begins now!'}
        </p>
        
        {currentStep === 1 && (
          <div className="mt-4 flex justify-center">
            <Link
              to="/login"
              className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-sm font-medium hover:bg-white/20 transition-all duration-300 shadow-lg"
            >
              <Shield className="h-4 w-4 mr-2" />
              Already have an account?
            </Link>
          </div>
        )}
      </div>

      <div className="relative z-10 mt-8 mx-auto w-full max-w-md px-4 sm:px-0">
        <div className="relative bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-2xl p-8">
          {/* Glassmorphism overlay */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-white/0 rounded-2xl"></div>
          
          {/* Step 1: Registration Form */}
          {currentStep === 1 && (
            <form className="relative space-y-6" onSubmit={handleSubmit(onSubmitForm)}>
              {/* Server Error Display */}
              {serverError && (
                <div className="bg-red-500/10 backdrop-blur-sm border border-red-500/20 rounded-lg p-3">
                  <p className="text-sm text-red-300 text-center">{serverError}</p>
                </div>
              )}
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white/90 mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                    <User className="h-5 w-5 text-green-400 drop-shadow-lg" />
                  </div>
                  <input
                    {...register('name', {
                      required: 'Name is required',
                      minLength: {
                        value: 2,
                        message: 'Name must be at least 2 characters'
                      }
                    })}
                    type="text"
                    className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.name.message}</p>
                )}
              </div>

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
                    onChange={(e) => {
                      // Clear server error when user starts typing
                      if (serverError) setServerError('');
                    }}
                  />
                </div>
                {errors.email && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.email.message}</p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-white/90 mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                    <Phone className="h-5 w-5 text-green-400 drop-shadow-lg" />
                  </div>
                  <input
                    {...register('phone', {
                      required: 'Phone number is required',
                      pattern: {
                        value: /^[0-9]{10,15}$/,
                        message: 'Invalid phone number'
                      }
                    })}
                    type="tel"
                    className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
                    placeholder="Enter your phone number"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.phone.message}</p>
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
                    placeholder="Create a strong password"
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
                
                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs text-white/70">Password Strength:</span>
                      <span className={`text-xs font-medium ${getPasswordStrength(password).color}`}>
                        {getPasswordStrength(password).label}
                      </span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          getPasswordStrength(password).score <= 2 ? 'bg-red-400' :
                          getPasswordStrength(password).score <= 3 ? 'bg-yellow-400' :
                          getPasswordStrength(password).score <= 4 ? 'bg-blue-400' : 'bg-green-400'
                        }`}
                        style={{ width: `${(getPasswordStrength(password).score / 5) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
                
                {/* Password Requirements */}
                <div className="mt-2 text-xs text-white/70 bg-white/5 backdrop-blur-sm px-3 py-2 rounded-lg border border-white/10">
                  <p className="font-medium mb-1">Password must contain:</p>
                  <ul className="space-y-1">
                    <li className={password && password.length >= 8 ? 'text-green-400' : ''}>• At least 8 characters</li>
                    <li className={password && /[A-Z]/.test(password) ? 'text-green-400' : ''}>• One uppercase letter (A-Z)</li>
                    <li className={password && /[a-z]/.test(password) ? 'text-green-400' : ''}>• One lowercase letter (a-z)</li>
                    <li className={password && /\d/.test(password) ? 'text-green-400' : ''}>• One number (0-9)</li>
                    <li className={password && /[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-400' : ''}>• One special character (!@#$%^&*)</li>
                  </ul>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-white/90 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
                    <Lock className="h-5 w-5 text-green-400 drop-shadow-lg" />
                  </div>
                  <input
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: value => value === password || 'Passwords do not match'
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-neutral-200 rounded-xl text-neutral-900 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all duration-300"
                    placeholder="Confirm your password"
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="mt-2 text-sm text-red-300 bg-red-500/10 backdrop-blur-sm px-3 py-1 rounded-lg border border-red-500/20">{errors.confirmPassword.message}</p>
                )}
              </div>

              {/* Address Field with Autocomplete */}
              <div>
                <label htmlFor="pickupAddress" className="block text-sm font-medium text-white/90 mb-2">
                  Address
                </label>
                <div>
                  <LocationAutocomplete
                    value={pickupAddress}
                    onChange={(value) => {
                      setPickupAddress(value);
                      // Trigger form validation update
                      setValue('pickupAddress', value, { shouldValidate: true });
                    }}
                    placeholder="Start typing your address..."
                    error={errors.pickupAddress?.message}
                    required={true}
                  />
                  <input
                    type="hidden"
                    {...register('pickupAddress', {
                      required: 'Address is required',
                      validate: (value) => value && value.trim() !== '' || 'Please select a valid address'
                    })}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="group relative w-full bg-gradient-to-r from-white to-green-50 text-primary-800 hover:from-green-50 hover:to-white font-bold py-4 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 flex justify-center items-center overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <LoadingSpinner size="small" />
                      <span className="ml-2">Sending OTP...</span>
                    </div>
                  ) : (
                    'Send Verification Code'
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Step 2: OTP Verification */}
          {currentStep === 2 && (
            <div className="space-y-4 sm:space-y-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-10 w-10 sm:h-12 sm:w-12 rounded-full bg-primary-100">
                  <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-primary-600" />
                </div>
                <div className="mt-3">
                  <h3 className="text-base sm:text-lg font-medium text-gray-900">Check your email</h3>
                  <p className="mt-2 text-xs sm:text-sm text-gray-600 px-2">
                    We sent a 6-digit verification code to <strong className="break-all">{formData?.email}</strong>
                  </p>
                </div>
              </div>

              <form onSubmit={handleOtpSubmit(onSubmitOtp)} className="space-y-4 sm:space-y-6">
                <div>
                  <label htmlFor="otpCode" className="block text-sm sm:text-base font-medium text-neutral-700 mb-2">
                    Verification Code
                  </label>
                  <div>
                    <input
                      {...registerOtp('otpCode', {
                        required: 'OTP code is required',
                        pattern: {
                          value: /^[0-9]{6}$/,
                          message: 'OTP must be exactly 6 digits'
                        }
                      })}
                      type="text"
                      maxLength={6}
                      className="input-field text-center text-lg sm:text-2xl tracking-widest h-12 sm:h-14"
                      placeholder="000000"
                      autoComplete="one-time-code"
                    />
                  </div>
                  {otpErrors.otpCode && (
                    <p className="mt-1 text-xs sm:text-sm text-red-600">{otpErrors.otpCode.message}</p>
                  )}
                </div>

                {/* Timer and Resend */}
                <div className="text-center">
                  {otpTimer > 0 ? (
                    <div className="flex items-center justify-center text-xs sm:text-sm text-gray-600">
                      <Clock className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                      Code expires in {formatTime(otpTimer)}
                    </div>
                  ) : (
                    <div className="text-xs sm:text-sm text-gray-600 px-2">
                      Didn't receive the code?{' '}
                      <button
                        type="button"
                        onClick={handleResendOtp}
                        disabled={resendLoading || !canResend}
                        className="font-medium text-primary-600 hover:text-primary-500 disabled:opacity-50"
                      >
                        {resendLoading ? 'Sending...' : 'Resend code'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="space-y-3 pt-2">
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed h-11 sm:h-12 text-sm sm:text-base font-medium"
                  >
                    {otpLoading ? (
                      <div className="flex items-center justify-center">
                        <LoadingSpinner size="small" />
                        <span className="ml-2">Verifying...</span>
                      </div>
                    ) : (
                      'Verify & Create Account'
                    )}
                  </button>
                  
                  <button
                    type="button"
                    onClick={goBackToForm}
                    className="w-full btn-secondary h-11 sm:h-12 text-sm sm:text-base font-medium"
                  >
                    <ArrowLeft className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                    Back to form
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Step 3: Success */}
          {currentStep === 3 && (
            <div className="text-center space-y-4 sm:space-y-6">
              <div className="mx-auto flex items-center justify-center h-12 w-12 sm:h-16 sm:w-16 rounded-full bg-green-100">
                <CheckCircle className="h-6 w-6 sm:h-8 sm:w-8 text-green-600" />
              </div>
              
              <div className="px-2">
                <h3 className="text-base sm:text-lg font-medium text-gray-900">Account created successfully!</h3>
                <p className="mt-2 text-xs sm:text-sm text-gray-600">
                  Your email has been verified and your account is now active.
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-3 sm:p-4">
                <div className="flex">
                  <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-400 flex-shrink-0 mt-0.5" />
                  <div className="ml-2 sm:ml-3">
                    <p className="text-xs sm:text-sm font-medium text-green-800">
                      You're all set!
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-green-700">
                      Redirecting you to login page in a few seconds...
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/login')}
                className="w-full btn-primary h-11 sm:h-12 text-sm sm:text-base font-medium"
              >
                Continue to Login
              </button>
            </div>
          )}

          {/* Terms and Privacy */}
          {currentStep === 1 && (
            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-neutral-200">
              <div className="text-xs sm:text-sm text-neutral-500 text-center bg-neutral-50 p-3 sm:p-4 rounded-lg leading-relaxed">
                By creating an account, you agree to our{' '}
                <span className="text-primary-700 font-medium">Terms of Service</span> and{' '}
                <span className="text-primary-700 font-medium">Privacy Policy</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Register;
