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
  Shield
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
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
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
    try {
      // Send OTP first
      const otpResult = await authService.sendRegistrationOtp(data.email, data.name);
      
      if (otpResult.success) {
        setFormData(data);
        setCurrentStep(2);
        setOtpTimer(600); // 10 minutes
        setCanResend(false);
        toast.success('OTP sent to your email!');
      } else {
        toast.error(otpResult.message);
      }
    } catch (error) {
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

  return (
    <div className="min-h-screen auth-bg flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="p-4 bg-gradient-to-br from-primary-700 to-primary-900 rounded-xl shadow-xl ring-4 ring-primary-200 ring-opacity-50">
            <Recycle className="h-8 w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-bold text-primary-900">
          {currentStep === 1 && 'Create your account'}
          {currentStep === 2 && 'Verify your email'}
          {currentStep === 3 && 'Account created!'}
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-600">
          {currentStep === 1 && (
            <>
              Or{' '}
              <Link
                to="/login"
                className="font-medium text-primary-700 hover:text-primary-800"
              >
                sign in to existing account
              </Link>
            </>
          )}
          {currentStep === 2 && 'Enter the 6-digit code sent to your email'}
          {currentStep === 3 && 'Welcome to E-Waste Management Portal!'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="auth-card py-8 px-4 sm:rounded-xl sm:px-10">
          
          {/* Step 1: Registration Form */}
          {currentStep === 1 && (
            <form className="space-y-6" onSubmit={handleSubmit(onSubmitForm)}>
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-neutral-700">
                  Full Name
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-neutral-400" />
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
                    className="input-field pl-10"
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
                  Email address
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[a-zA-Z0-9._%+-]+@(gmail\.com|yahoo\.com|outlook\.com|hotmail\.com|[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/i,
                        message: 'Please enter a valid email address (e.g., user@gmail.com)'
                      },
                      validate: {
                        noSpaces: value => !/\s/.test(value) || 'Email cannot contain spaces',
                        lowercase: value => value === value.toLowerCase() || 'Email should be in lowercase'
                      }
                    })}
                    type="email"
                    className="input-field pl-10"
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-neutral-700">
                  Phone Number
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-neutral-400" />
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
                    className="input-field pl-10"
                    placeholder="Enter your phone number"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
                  Password
                </label>
                <div className="mt-1 relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 8,
                        message: 'Password must be at least 8 characters'
                      },
                      validate: {
                        hasUpperCase: value => /[A-Z]/.test(value) || 'Password must contain at least one uppercase letter',
                        hasLowerCase: value => /[a-z]/.test(value) || 'Password must contain at least one lowercase letter',
                        hasNumber: value => /\d/.test(value) || 'Password must contain at least one number',
                        hasSpecialChar: value => /[!@#$%^&*(),.?":{}|<>]/.test(value) || 'Password must contain at least one special character (!@#$%^&*)',
                        noSpaces: value => !/\s/.test(value) || 'Password cannot contain spaces'
                      }
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className="input-field pl-10 pr-10"
                    placeholder="Create a strong password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
                
                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-3 space-y-2">
                    <div className="text-xs font-medium text-neutral-700">Password Strength:</div>
                    <div className="space-y-1">
                      <div className={`flex items-center gap-2 text-xs ${
                        password.length >= 8 ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          password.length >= 8 ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        At least 8 characters
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${
                        /[A-Z]/.test(password) ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          /[A-Z]/.test(password) ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        One uppercase letter (A-Z)
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${
                        /[a-z]/.test(password) ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          /[a-z]/.test(password) ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        One lowercase letter (a-z)
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${
                        /\d/.test(password) ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          /\d/.test(password) ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        One number (0-9)
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${
                        /[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          /[!@#$%^&*(),.?":{}|<>]/.test(password) ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        One special character (!@#$%^&*)
                      </div>
                      <div className={`flex items-center gap-2 text-xs ${
                        !/\s/.test(password) ? 'text-green-600' : 'text-red-500'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          !/\s/.test(password) ? 'bg-green-500' : 'bg-red-400'
                        }`}></div>
                        No spaces allowed
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Pickup Address Field with Autocomplete */}
              <div>
                <label htmlFor="pickupAddress" className="block text-sm font-medium text-neutral-700">
                  Pickup Address
                </label>
                <div className="mt-1">
                  <LocationAutocomplete
                    value={pickupAddress}
                    onChange={setPickupAddress}
                    placeholder="Start typing your address..."
                    error={errors.pickupAddress?.message}
                    required={true}
                  />
                  <input
                    type="hidden"
                    {...register('pickupAddress', {
                      required: 'Pickup address is required',
                      validate: () => pickupAddress.trim() !== '' || 'Please select a valid address'
                    })}
                    value={pickupAddress}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed h-12 flex items-center justify-center"
                >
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
            <div className="space-y-6">
              <div className="text-center">
                <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-primary-100">
                  <Shield className="h-6 w-6 text-primary-600" />
                </div>
                <div className="mt-3">
                  <h3 className="text-lg font-medium text-gray-900">Check your email</h3>
                  <p className="mt-2 text-sm text-gray-600">
                    We sent a 6-digit verification code to <strong>{formData?.email}</strong>
                  </p>
                </div>
              </div>

              <form onSubmit={handleOtpSubmit(onSubmitOtp)} className="space-y-6">
                <div>
                  <label htmlFor="otpCode" className="block text-sm font-medium text-neutral-700">
                    Verification Code
                  </label>
                  <div className="mt-1">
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
                      className="input-field text-center text-2xl tracking-widest"
                      placeholder="000000"
                      autoComplete="one-time-code"
                    />
                  </div>
                  {otpErrors.otpCode && (
                    <p className="mt-1 text-sm text-red-600">{otpErrors.otpCode.message}</p>
                  )}
                </div>

                {/* Timer and Resend */}
                <div className="text-center">
                  {otpTimer > 0 ? (
                    <div className="flex items-center justify-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-1" />
                      Code expires in {formatTime(otpTimer)}
                    </div>
                  ) : (
                    <div className="text-sm text-gray-600">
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
                <div className="space-y-3">
                  <button
                    type="submit"
                    disabled={otpLoading}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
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
                    className="w-full btn-secondary"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to form
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Step 3: Success */}
          {currentStep === 3 && (
            <div className="text-center space-y-6">
              <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              
              <div>
                <h3 className="text-lg font-medium text-gray-900">Account created successfully!</h3>
                <p className="mt-2 text-sm text-gray-600">
                  Your email has been verified and your account is now active.
                </p>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-green-800">
                      You're all set!
                    </p>
                    <p className="mt-1 text-sm text-green-700">
                      Redirecting you to login page in a few seconds...
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => navigate('/login')}
                className="w-full btn-primary"
              >
                Continue to Login
              </button>
            </div>
          )}

          {/* Terms and Privacy */}
          {currentStep === 1 && (
            <div className="mt-6 pt-6 border-t border-neutral-200">
              <div className="text-xs text-neutral-500 text-center bg-neutral-50 p-3 rounded-lg">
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
