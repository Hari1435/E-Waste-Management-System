package com.example.E_Waste.Management.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service
public class EmailService {
    
    @Autowired
    private JavaMailSender mailSender;
    
    @Autowired
    private TemplateEngine templateEngine;
    
    @Value("${spring.mail.username:noreply@ewaste.com}")
    private String fromEmail;
    
    /**
     * Send registration OTP via email
     */
    public boolean sendRegistrationOtp(String toEmail, String userName, String otpCode, int expiryMinutes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Verify Your E-Waste Portal Registration");
            
            String htmlContent = buildRegistrationOtpEmailContent(userName, otpCode, expiryMinutes);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Registration OTP email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send registration OTP email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send password reset OTP via email
     */
    public boolean sendPasswordResetOtp(String toEmail, String userName, String otpCode, int expiryMinutes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Reset Your E-Waste Portal Password");
            
            String htmlContent = buildPasswordResetOtpEmailContent(userName, otpCode, expiryMinutes);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Password reset OTP email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send password reset OTP email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send simple text email (fallback method)
     */
    public boolean sendSimpleOtpEmail(String toEmail, String subject, String content) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject(subject);
            message.setText(content);
            
            mailSender.send(message);
            System.out.println("✅ Simple OTP email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send simple OTP email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Build HTML content for registration OTP email
     */
    private String buildRegistrationOtpEmailContent(String userName, String otpCode, int expiryMinutes) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Verify Your Registration</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f4f4f4; }
                    .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
                    .header { text-align: center; margin-bottom: 30px; }
                    .logo { font-size: 24px; font-weight: bold; color: #22c55e; margin-bottom: 10px; }
                    .otp-box { background: #f8f9fa; border: 2px dashed #22c55e; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #22c55e; letter-spacing: 5px; margin: 10px 0; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">🌱 E-Waste Management Portal</div>
                        <h2>Verify Your Registration</h2>
                    </div>
                    
                    <p>Hello <strong>%s</strong>,</p>
                    
                    <p>Thank you for registering with our E-Waste Management Portal! To complete your registration, please verify your email address using the OTP code below:</p>
                    
                    <div class="otp-box">
                        <p>Your verification code is:</p>
                        <div class="otp-code">%s</div>
                        <p><small>This code will expire in %d minutes</small></p>
                    </div>
                    
                    <p>Please enter this code in the verification form to activate your account and start submitting e-waste collection requests.</p>
                    
                    <div class="warning">
                        <strong>⚠️ Security Notice:</strong>
                        <ul>
                            <li>Never share this OTP with anyone</li>
                            <li>Our team will never ask for your OTP over phone or email</li>
                            <li>If you didn't request this registration, please ignore this email</li>
                        </ul>
                    </div>
                    
                    <p>If you have any questions or need assistance, please contact our support team.</p>
                    
                    <p>Best regards,<br>
                    <strong>E-Waste Management Team</strong></p>
                    
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>© 2024 E-Waste Management Portal. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(userName, otpCode, expiryMinutes);
    }
    
    /**
     * Build HTML content for password reset OTP email
     */
    private String buildPasswordResetOtpEmailContent(String userName, String otpCode, int expiryMinutes) {
        return """
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Reset Your Password</title>
                <style>
                    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; background-color: #f4f4f4; }
                    .container { max-width: 600px; margin: 0 auto; background: white; padding: 30px; border-radius: 10px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
                    .header { text-align: center; margin-bottom: 30px; }
                    .logo { font-size: 24px; font-weight: bold; color: #ef4444; margin-bottom: 10px; }
                    .otp-box { background: #fef2f2; border: 2px dashed #ef4444; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
                    .otp-code { font-size: 32px; font-weight: bold; color: #ef4444; letter-spacing: 5px; margin: 10px 0; }
                    .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
                    .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <div class="logo">🔒 E-Waste Management Portal</div>
                        <h2>Password Reset Request</h2>
                    </div>
                    
                    <p>Hello <strong>%s</strong>,</p>
                    
                    <p>We received a request to reset your password for your E-Waste Management Portal account. Use the OTP code below to proceed with resetting your password:</p>
                    
                    <div class="otp-box">
                        <p>Your password reset code is:</p>
                        <div class="otp-code">%s</div>
                        <p><small>This code will expire in %d minutes</small></p>
                    </div>
                    
                    <p>If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
                    
                    <div class="warning">
                        <strong>⚠️ Security Notice:</strong>
                        <ul>
                            <li>Never share this OTP with anyone</li>
                            <li>Our team will never ask for your OTP over phone or email</li>
                            <li>If you suspect unauthorized access, contact support immediately</li>
                        </ul>
                    </div>
                    
                    <p>If you have any questions or need assistance, please contact our support team.</p>
                    
                    <p>Best regards,<br>
                    <strong>E-Waste Management Team</strong></p>
                    
                    <div class="footer">
                        <p>This is an automated message. Please do not reply to this email.</p>
                        <p>© 2024 E-Waste Management Portal. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(userName, otpCode, expiryMinutes);
    }
    
    /**
     * Send welcome email to newly created pickup person
     */
    public boolean sendPickupPersonWelcomeEmail(String toEmail, String fullName, String password, 
                                              String employeeId, String phoneNumber, String createdByAdmin) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("Welcome to E-Waste Management Team - Your Account Details");
            
            // Create Thymeleaf context with variables
            Context context = new Context();
            context.setVariable("fullName", fullName);
            context.setVariable("email", toEmail);
            context.setVariable("password", password);
            context.setVariable("employeeId", employeeId);
            context.setVariable("phoneNumber", phoneNumber);
            context.setVariable("createdByAdmin", createdByAdmin);
            
            // Process the template
            String htmlContent = templateEngine.process("pickup-person-welcome", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Pickup person welcome email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send pickup person welcome email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send welcome email to new user after successful registration
     */
    public boolean sendUserWelcomeEmail(String toEmail, String userName) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("🌱 Welcome to EcoWaste - Your Sustainable Journey Begins!");
            
            // Create context for template
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("userEmail", toEmail);
            
            // Process the template
            String htmlContent = templateEngine.process("user-welcome", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Welcome email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send welcome email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send request approved email
     */
    public boolean sendRequestApprovedEmail(String toEmail, String userName, String requestId, 
                                          String deviceType, String brand, String model, String status, String adminNotes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("✅ Great News! Your E-Waste Request Has Been Approved");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("brand", brand);
            context.setVariable("model", model);
            context.setVariable("status", status);
            context.setVariable("adminNotes", adminNotes);
            
            String htmlContent = templateEngine.process("request-approved", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Request approved email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send request approved email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send request rejected email
     */
    public boolean sendRequestRejectedEmail(String toEmail, String userName, String requestId, 
                                          String deviceType, String brand, String model, String submittedDate, String adminNotes) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("📋 Update Required for Your E-Waste Request");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("brand", brand);
            context.setVariable("model", model);
            context.setVariable("submittedDate", submittedDate);
            context.setVariable("adminNotes", adminNotes);
            
            String htmlContent = templateEngine.process("request-rejected-new", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Request rejected email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send request rejected email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send request scheduled email (not yet assigned to pickup person)
     */
    public boolean sendRequestScheduledEmail(String toEmail, String userName, String requestId, 
                                           String deviceType, String scheduledDate, String timeSlot, 
                                           String pickupAddress, String preparationInstructions) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("📅 Your E-Waste Pickup Has Been Scheduled!");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("scheduledDate", scheduledDate);
            context.setVariable("timeSlot", timeSlot);
            context.setVariable("pickupAddress", pickupAddress);
            context.setVariable("preparationInstructions", preparationInstructions);
            
            String htmlContent = templateEngine.process("request-scheduled", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Request scheduled email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send request scheduled email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send pickup person assigned email
     */
    public boolean sendPickupPersonAssignedEmail(String toEmail, String userName, String requestId, 
                                                String deviceType, String pickupPersonName, String pickupPersonPhone, 
                                                String pickupPersonEmail, String scheduledDate, String timeSlot, 
                                                String pickupAddress, String specialInstructions) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("🚚 Pickup Person Assigned - Your E-Waste Collection is Ready!");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("pickupPersonName", pickupPersonName);
            context.setVariable("pickupPersonPhone", pickupPersonPhone);
            context.setVariable("pickupPersonEmail", pickupPersonEmail);
            context.setVariable("scheduledDate", scheduledDate);
            context.setVariable("timeSlot", timeSlot);
            context.setVariable("pickupAddress", pickupAddress);
            context.setVariable("specialInstructions", specialInstructions);
            
            String htmlContent = templateEngine.process("request-in-progress-new", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Pickup person assigned email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send pickup person assigned email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send OTP verification for pickup email
     */
    public boolean sendPickupOTPEmail(String toEmail, String userName, String requestId, 
                                     String otpCode, String pickupPersonName, String estimatedArrival, String contactNumber) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("🔐 Pickup Verification Code - Your E-Waste Collection");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("otpCode", otpCode);
            context.setVariable("pickupPersonName", pickupPersonName);
            context.setVariable("estimatedArrival", estimatedArrival);
            context.setVariable("contactNumber", contactNumber);
            
            String htmlContent = templateEngine.process("pickup-otp", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Pickup OTP email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send pickup OTP email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send pickup completed email
     */
    public boolean sendPickupCompletedEmail(String toEmail, String userName, String requestId, 
                                          String deviceType, String pickupDate, String pickupPersonName, 
                                          String itemsCollected, String recyclingCertificate, 
                                          String environmentalImpact, String feedbackUrl) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(toEmail);
            helper.setSubject("🎉 Pickup Completed Successfully - Thank You for Going Green!");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("pickupDate", pickupDate);
            context.setVariable("pickupPersonName", pickupPersonName);
            context.setVariable("itemsCollected", itemsCollected);
            context.setVariable("recyclingCertificate", recyclingCertificate);
            context.setVariable("environmentalImpact", environmentalImpact);
            context.setVariable("feedbackUrl", feedbackUrl);
            
            String htmlContent = templateEngine.process("request-completed-new", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Pickup completed email sent successfully to: " + toEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send pickup completed email to: " + toEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send admin notification email when new e-waste request is created
     */
    public boolean sendAdminNewRequestNotification(String adminEmail, String userName, String userEmail, 
                                                  String requestId, String deviceType, String brand, String model, 
                                                  String condition, String pickupAddress, String submittedDate, 
                                                  String userPhone) {
        System.out.println("📧 EmailService.sendAdminNewRequestNotification called for admin: " + adminEmail);
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(adminEmail);
            helper.setSubject("🔔 New E-Waste Pickup Request - Action Required");
            
            Context context = new Context();
            context.setVariable("userName", userName);
            context.setVariable("userEmail", userEmail);
            context.setVariable("requestId", requestId);
            context.setVariable("deviceType", deviceType);
            context.setVariable("brand", brand);
            context.setVariable("model", model);
            context.setVariable("condition", condition);
            context.setVariable("pickupAddress", pickupAddress);
            context.setVariable("submittedDate", submittedDate);
            context.setVariable("userPhone", userPhone);
            
            String htmlContent = templateEngine.process("admin-new-request", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Admin new request notification email sent successfully to: " + adminEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send admin new request notification email to: " + adminEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * Send pickup person notification email when assigned to a request
     */
    public boolean sendPickupPersonAssignmentNotification(String pickupPersonEmail, String pickupPersonName, 
                                                         String requestId, String userName, String userPhone, 
                                                         String deviceType, String brand, String model, 
                                                         String pickupAddress, String scheduledDate, String timeSlot, 
                                                         String specialInstructions, String userEmail) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(pickupPersonEmail);
            helper.setSubject("📋 New Pickup Assignment - E-Waste Collection Task");
            
            Context context = new Context();
            context.setVariable("pickupPersonName", pickupPersonName);
            context.setVariable("requestId", requestId);
            context.setVariable("userName", userName);
            context.setVariable("userPhone", userPhone);
            context.setVariable("userEmail", userEmail);
            context.setVariable("deviceType", deviceType);
            context.setVariable("brand", brand);
            context.setVariable("model", model);
            context.setVariable("pickupAddress", pickupAddress);
            context.setVariable("scheduledDate", scheduledDate);
            context.setVariable("timeSlot", timeSlot);
            context.setVariable("specialInstructions", specialInstructions);
            
            String htmlContent = templateEngine.process("pickup-person-assignment", context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            System.out.println("✅ Pickup person assignment notification email sent successfully to: " + pickupPersonEmail);
            return true;
            
        } catch (Exception e) {
            System.err.println("❌ Failed to send pickup person assignment notification email to: " + pickupPersonEmail + ", Error: " + e.getMessage());
            return false;
        }
    }
}
