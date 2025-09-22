import React, { useState, useEffect } from 'react';
import { X, Shield, Clock, AlertCircle, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const OTPVerificationModal = ({ 
  isOpen, 
  onClose, 
  onVerify, 
  requestId, 
  pickupPersonId,
  requestDetails 
}) => {
  console.log('OTPVerificationModal rendered with isOpen:', isOpen);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [otpGenerated, setOtpGenerated] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [isExpired, setIsExpired] = useState(false);

  // Timer effect
  useEffect(() => {
    if (otpGenerated && timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsExpired(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [otpGenerated, timeLeft]);

  // Format time display
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Generate OTP
  const handleGenerateOTP = async () => {
    setIsGenerating(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/pickup-otp/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          requestId: requestId,
          pickupPersonId: pickupPersonId
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setOtpGenerated(true);
        setTimeLeft(600); // Reset timer
        setIsExpired(false);
        toast.success('OTP sent to customer\'s email successfully!');
      } else {
        toast.error(data.message || 'Failed to generate OTP');
      }
    } catch (error) {
      toast.error('Failed to generate OTP. Please try again.');
      console.error('OTP generation error:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    if (value.length > 1) return; // Only allow single digit
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  // Handle backspace
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Verify OTP
  const handleVerifyOTP = async () => {
    const otpCode = otp.join('');
    if (otpCode.length !== 6) {
      toast.error('Please enter complete 6-digit OTP');
      return;
    }

    setIsVerifying(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:8080/api/pickup-otp/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          requestId: requestId,
          otpCode: otpCode,
          pickupPersonId: pickupPersonId
        })
      });

      const data = await response.json();
      
      if (data.success && data.verified) {
        toast.success('OTP verified successfully!');
        onVerify(true);
      } else {
        toast.error(data.message || 'Invalid OTP. Please try again.');
        setOtp(['', '', '', '', '', '']); // Clear OTP inputs
      }
    } catch (error) {
      toast.error('Failed to verify OTP. Please try again.');
      console.error('OTP verification error:', error);
    } finally {
      setIsVerifying(false);
    }
  };

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      console.log('Modal opened - resetting state');
      setOtp(['', '', '', '', '', '']);
      setIsVerifying(false);
      setOtpGenerated(true); // Set to true since OTP is already generated
      setTimeLeft(600);
      setIsExpired(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">OTP Verification</h3>
              <p className="text-sm text-gray-500">Pickup Confirmation Required</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Request Details */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Request Details</h4>
          <div className="space-y-1 text-sm text-gray-600">
            <p><span className="font-medium">Request ID:</span> #{requestId}</p>
            <p><span className="font-medium">Device:</span> {requestDetails?.deviceType}</p>
            <p><span className="font-medium">Customer:</span> {requestDetails?.userName}</p>
          </div>
        </div>

        {!otpGenerated ? (
          /* Generate OTP Step */
          <div className="text-center">
            <div className="mb-4">
              <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-3" />
              <p className="text-gray-700 mb-2">
                To confirm pickup, an OTP will be sent to the customer's email.
              </p>
              <p className="text-sm text-gray-500">
                The customer must provide this OTP to complete the pickup process.
              </p>
            </div>
            
            <button
              onClick={handleGenerateOTP}
              disabled={isGenerating}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isGenerating ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Sending OTP...
                </div>
              ) : (
                'Send OTP to Customer'
              )}
            </button>
          </div>
        ) : (
          /* OTP Input Step */
          <div>
            <div className="text-center mb-6">
              <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-3" />
              <p className="text-gray-700 mb-2">
                OTP sent to customer's email successfully!
              </p>
              <p className="text-sm text-gray-500">
                Ask the customer to provide the 6-digit OTP from their email.
              </p>
            </div>

            {/* Timer */}
            <div className="flex items-center justify-center gap-2 mb-4">
              <Clock className="h-4 w-4 text-gray-500" />
              <span className={`text-sm font-medium ${isExpired ? 'text-red-600' : timeLeft < 60 ? 'text-orange-600' : 'text-gray-600'}`}>
                {isExpired ? 'OTP Expired' : `Time remaining: ${formatTime(timeLeft)}`}
              </span>
            </div>

            {/* OTP Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Enter 6-digit OTP
              </label>
              <div className="flex gap-2 justify-center">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    maxLength="1"
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    className="w-12 h-12 text-center text-lg font-semibold border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={isExpired}
                  />
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleGenerateOTP}
                disabled={isGenerating || !isExpired}
                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isGenerating ? 'Sending...' : 'Resend OTP'}
              </button>
              <button
                onClick={handleVerifyOTP}
                disabled={isVerifying || isExpired || otp.join('').length !== 6}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isVerifying ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Verifying...
                  </div>
                ) : (
                  'Verify & Confirm Pickup'
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OTPVerificationModal;
