import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const OTPModal = ({ isOpen, onClose, onVerify, otpRequestData, user, pickupOTPService, toast }) => {
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes in seconds
  const [canResend, setCanResend] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // Auto-focus OTP input when modal opens
    setTimeout(() => {
      const input = document.getElementById('otp-modal-input');
      if (input) input.focus();
    }, 100);

    // Disable body scroll
    document.body.style.overflow = 'hidden';

    // Reset timers
    setTimeLeft(600);
    setCanResend(false);
    setResendCooldown(30); // 30 second cooldown before first resend

    return () => {
      // Re-enable body scroll
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, timeLeft]);

  useEffect(() => {
    if (!isOpen || resendCooldown <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setResendCooldown(prev => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, resendCooldown]);

  if (!isOpen) return null;

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleResendOTP = async () => {
    if (!canResend || isResending) return;

    setIsResending(true);
    try {
      await pickupOTPService.generateOTP(otpRequestData.pickupId, user.id);
      toast.success('New OTP sent to customer email');
      setTimeLeft(600); // Reset timer
      setCanResend(false);
      setResendCooldown(60); // 1 minute cooldown after resend
    } catch (error) {
      console.error('Error resending OTP:', error);
      toast.error('Failed to resend OTP. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const handleVerify = async () => {
    const otpValue = document.getElementById('otp-modal-input').value;
    if (otpValue.length === 6) {
      try {
        const result = await pickupOTPService.verifyOTP(
          otpRequestData.pickupId,
          otpValue,
          user.id
        );
        if (result.verified) {
          onVerify(true);
          toast.success('OTP verified successfully!');
        } else {
          toast.error('Invalid OTP. Please try again.');
        }
      } catch (error) {
        console.error('OTP verification error:', error);
        toast.error('OTP verification failed');
      }
    } else {
      toast.error('Please enter a 6-digit OTP');
    }
  };

  const modalContent = (
    <div 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999999,
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <div 
        style={{
          backgroundColor: 'white',
          padding: '30px',
          borderRadius: '12px',
          maxWidth: '450px',
          width: '90%',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '25px' }}>
          <div 
            style={{
              width: '60px',
              height: '60px',
              backgroundColor: '#dbeafe',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 15px auto'
            }}
          >
            <svg 
              style={{ width: '30px', height: '30px', color: '#2563eb' }}
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" 
              />
            </svg>
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 10px 0' }}>
            OTP Verification Required
          </h2>
          <p style={{ fontSize: '14px', color: '#6b7280', margin: '0 0 8px 0' }}>
            An OTP has been sent to the customer's email. Please ask the customer for the 6-digit OTP to confirm pickup.
          </p>
          <div style={{ fontSize: '12px', color: timeLeft <= 60 ? '#dc2626' : '#059669', fontWeight: '500' }}>
            {timeLeft > 0 ? `OTP expires in ${formatTime(timeLeft)}` : 'OTP has expired'}
          </div>
        </div>

        <div style={{ marginBottom: '25px' }}>
          <label 
            style={{ 
              display: 'block', 
              fontSize: '14px', 
              fontWeight: '500', 
              color: '#374151', 
              marginBottom: '8px' 
            }}
          >
            Enter 6-digit OTP
          </label>
          <input
            type="text"
            id="otp-modal-input"
            maxLength="6"
            placeholder="000000"
            style={{
              width: '100%',
              padding: '12px',
              border: '2px solid #d1d5db',
              borderRadius: '8px',
              textAlign: 'center',
              fontSize: '18px',
              letterSpacing: '4px',
              fontWeight: 'bold',
              outline: 'none',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#2563eb';
              e.target.style.boxShadow = '0 0 0 3px rgba(37, 99, 235, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#d1d5db';
              e.target.style.boxShadow = 'none';
            }}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/\D/g, '');
            }}
            onPaste={(e) => {
              e.preventDefault();
              const paste = (e.clipboardData || window.clipboardData).getData('text');
              const numbers = paste.replace(/\D/g, '').slice(0, 6);
              e.target.value = numbers;
            }}
            onKeyPress={(e) => {
              if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete') {
                e.preventDefault();
              }
            }}
          />
        </div>

        {/* Resend OTP Button */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <button
            onClick={handleResendOTP}
            disabled={!canResend || isResending || timeLeft <= 0}
            style={{
              padding: '8px 16px',
              fontSize: '12px',
              fontWeight: '500',
              color: canResend && timeLeft > 0 ? '#2563eb' : '#9ca3af',
              backgroundColor: 'transparent',
              border: 'none',
              borderRadius: '4px',
              cursor: canResend && timeLeft > 0 ? 'pointer' : 'not-allowed',
              outline: 'none',
              textDecoration: canResend && timeLeft > 0 ? 'underline' : 'none'
            }}
          >
            {isResending ? 'Sending...' : 
             !canResend && resendCooldown > 0 ? `Resend OTP (${resendCooldown}s)` :
             timeLeft <= 0 ? 'OTP Expired' :
             'Resend OTP'}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={onClose}
            style={{
              flex: 1,
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
              color: '#374151',
              backgroundColor: '#f3f4f6',
              border: '1px solid #d1d5db',
              borderRadius: '8px',
              cursor: 'pointer',
              outline: 'none'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#e5e7eb'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#f3f4f6'}
          >
            Cancel
          </button>
          <button
            onClick={handleVerify}
            disabled={timeLeft <= 0}
            style={{
              flex: 1,
              padding: '12px 16px',
              fontSize: '14px',
              fontWeight: '500',
              color: 'white',
              backgroundColor: timeLeft <= 0 ? '#9ca3af' : '#2563eb',
              border: '1px solid transparent',
              borderRadius: '8px',
              cursor: timeLeft <= 0 ? 'not-allowed' : 'pointer',
              outline: 'none'
            }}
            onMouseOver={(e) => {
              if (timeLeft > 0) e.target.style.backgroundColor = '#1d4ed8';
            }}
            onMouseOut={(e) => {
              if (timeLeft > 0) e.target.style.backgroundColor = '#2563eb';
            }}
          >
            {timeLeft <= 0 ? 'OTP Expired' : 'Verify OTP'}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default OTPModal;
