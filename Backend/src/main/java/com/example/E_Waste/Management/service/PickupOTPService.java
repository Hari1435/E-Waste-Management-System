package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.PickupOTP;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import com.example.E_Waste.Management.repository.PickupOTPRepository;
import com.example.E_Waste.Management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
@Transactional
public class PickupOTPService {

    @Autowired
    private PickupOTPRepository pickupOTPRepository;

    @Autowired
    private EWasteRequestRepository eWasteRequestRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    private static final SecureRandom random = new SecureRandom();

    /**
     * Generate and send OTP for pickup verification
     */
    public String generatePickupOTP(Long requestId, Long pickupPersonId) {
        // Find the e-waste request
        EWasteRequest request = eWasteRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("E-waste request not found"));

        // Find the user who created the request
        User user = userRepository.findById(request.getUser().getId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Check if there's already an active OTP for this request and pickup person
        Optional<PickupOTP> existingOTP = pickupOTPRepository.findActiveOTPByRequestAndPickupPerson(requestId, pickupPersonId);
        if (existingOTP.isPresent()) {
            // Cancel existing OTP
            PickupOTP otp = existingOTP.get();
            otp.setStatus(PickupOTP.OTPStatus.CANCELLED);
            pickupOTPRepository.save(otp);
        }

        // Generate new 6-digit OTP
        String otpCode = generateRandomOTP();

        // Create new OTP record
        PickupOTP pickupOTP = new PickupOTP(
                requestId,
                pickupPersonId,
                otpCode,
                user.getEmail(),
                user.getPhone()
        );

        // Save OTP
        pickupOTPRepository.save(pickupOTP);

        // Send OTP via email
        sendOTPEmail(user, request, otpCode);

        return otpCode;
    }

    /**
     * Verify OTP and return verification result
     */
    public boolean verifyPickupOTP(Long requestId, String otpCode, Long pickupPersonId) {
        Optional<PickupOTP> otpOptional = pickupOTPRepository.findByOtpCodeAndRequestId(otpCode, requestId);
        
        if (otpOptional.isEmpty()) {
            return false;
        }

        PickupOTP otp = otpOptional.get();

        // Check if OTP is valid
        if (!otp.isValid() || !otp.getPickupPersonId().equals(pickupPersonId)) {
            return false;
        }

        // Check if OTP has expired
        if (LocalDateTime.now().isAfter(otp.getExpiresAt())) {
            otp.markAsExpired();
            pickupOTPRepository.save(otp);
            return false;
        }

        // Mark OTP as used
        otp.markAsUsed();
        pickupOTPRepository.save(otp);

        return true;
    }

    /**
     * Check if OTP is required for pickup status update
     */
    public boolean isOTPRequired(String currentStatus, String newStatus) {
        // OTP is required when updating from STARTED to PICKED_UP
        return "STARTED".equals(currentStatus) && "PICKED_UP".equals(newStatus);
    }

    /**
     * Generate random 6-digit OTP
     */
    private String generateRandomOTP() {
        int otp = 100000 + random.nextInt(900000);
        return String.valueOf(otp);
    }

    /**
     * Send OTP via email
     */
    private void sendOTPEmail(User user, EWasteRequest request, String otpCode) {
        try {
            String subject = "E-Waste Pickup Verification - OTP Required";
            String body = buildOTPEmailBody(user.getName(), request, otpCode);
            
            emailService.sendSimpleOtpEmail(user.getEmail(), subject, body);
        } catch (Exception e) {
            // Log error but don't fail the OTP generation
            System.err.println("Failed to send OTP email: " + e.getMessage());
        }
    }

    /**
     * Build OTP email body
     */
    private String buildOTPEmailBody(String userName, EWasteRequest request, String otpCode) {
        return String.format("""
            Dear %s,
            
            Your e-waste pickup is about to begin!
            
            Request Details:
            - Device: %s %s %s
            - Pickup Address: %s
            - Request ID: %s
            
            To confirm that you have received your device for pickup, please provide the following OTP to the pickup person:
            
            OTP: %s
            
            This OTP is valid for 10 minutes only.
            
            If you did not request this pickup or have any concerns, please contact our support team immediately.
            
            Thank you for choosing our E-Waste Management service!
            
            Best regards,
            E-Waste Management Team
            """, 
            userName,
            request.getBrand(),
            request.getModel(),
            request.getDeviceType(),
            request.getPickupAddress(),
            request.getId(),
            otpCode
        );
    }

    /**
     * Clean up expired OTPs
     */
    @Transactional
    public void cleanupExpiredOTPs() {
        var expiredOTPs = pickupOTPRepository.findExpiredOTPs(LocalDateTime.now());
        for (PickupOTP otp : expiredOTPs) {
            otp.markAsExpired();
        }
        pickupOTPRepository.saveAll(expiredOTPs);
    }

    /**
     * Get active OTP for request and pickup person
     */
    public Optional<PickupOTP> getActiveOTP(Long requestId, Long pickupPersonId) {
        return pickupOTPRepository.findActiveOTPByRequestAndPickupPerson(requestId, pickupPersonId);
    }
}
