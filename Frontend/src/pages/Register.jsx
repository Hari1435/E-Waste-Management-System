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
        toast.error(otpResult.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('OTP sending error:', error);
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
    <div className="min-h-screen auth-bg flex flex-col justify-center py-4 sm:py-8 lg:py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-sm sm:max-w-md lg:max-w-lg">
        <div className="flex justify-center">
          <div className="p-3 sm:p-4 bg-gradient-to-br from-primary-700 to-primary-900 rounded-xl shadow-xl ring-4 ring-primary-200 ring-opacity-50">
            <Recycle className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
          </div>
        </div>
        <h2 className="mt-4 sm:mt-6 text-center text-2xl sm:text-3xl font-bold text-primary-900">
          {currentStep === 1 && 'Create your account'}
          {currentStep === 2 && 'Verify your email'}
          {currentStep === 3 && 'Account created!'}
        </h2>
        <p className="mt-2 text-center text-sm sm:text-base text-neutral-600 px-2">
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

      <div className="mt-6 sm:mt-8 mx-auto w-full max-w-sm sm:max-w-md lg:max-w-lg">
        <div className="auth-card py-6 sm:py-8 px-4 sm:px-6 lg:px-10 rounded-xl">
          
          {/* Step 1: Registration Form */}
          {currentStep === 1 && (
            <form className="space-y-4 sm:space-y-6" onSubmit={handleSubmit(onSubmitForm)}>
              {/* Name Field */}
              <div>
                <label htmlFor="name" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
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
                    className="input-field pl-9 sm:pl-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="Enter your full name"
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address'
                      }
                    })}
                    type="email"
                    className="input-field pl-9 sm:pl-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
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
                    className="input-field pl-9 sm:pl-10 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="Enter your phone number"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.phone.message}</p>
                )}
              </div>

              {/* Password Field */}
              <div>
                <label htmlFor="password" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      }
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className="input-field pl-9 sm:pl-10 pr-10 sm:pr-12 text-sm sm:text-base h-11 sm:h-12"
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400 hover:text-neutral-600" />
                    ) : (
                      <Eye className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400 hover:text-neutral-600" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              {/* Address Field with Autocomplete */}
              <div>
                <label htmlFor="pickupAddress" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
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
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed h-11 sm:h-12 flex items-center justify-center text-sm sm:text-base font-medium"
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
