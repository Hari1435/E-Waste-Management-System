package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.EmailService;
import com.example.E_Waste.Management.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "*")
public class EmailController {

    @Autowired
    private EmailService emailService;
    
    @Autowired
    private NotificationService notificationService;

    /**
     * Send request approved email
     */
    @PostMapping("/request-approved")
    public ResponseEntity<Map<String, Object>> sendRequestApprovedEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String brand = request.get("brand");
            String model = request.get("model");
            String status = request.get("status");
            String adminNotes = request.get("adminNotes");
            
            boolean success = emailService.sendRequestApprovedEmail(
                toEmail, userName, requestId, deviceType, brand, model, status, adminNotes
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Request approved email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send request approved email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send request rejected email
     */
    @PostMapping("/request-rejected")
    public ResponseEntity<Map<String, Object>> sendRequestRejectedEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String brand = request.get("brand");
            String model = request.get("model");
            String submittedDate = request.get("submittedDate");
            String adminNotes = request.get("adminNotes");
            
            boolean success = emailService.sendRequestRejectedEmail(
                toEmail, userName, requestId, deviceType, brand, model, submittedDate, adminNotes
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Request rejected email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send request rejected email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send request scheduled email
     */
    @PostMapping("/request-scheduled")
    public ResponseEntity<Map<String, Object>> sendRequestScheduledEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String scheduledDate = request.get("scheduledDate");
            String timeSlot = request.get("timeSlot");
            String pickupAddress = request.get("pickupAddress");
            String preparationInstructions = request.get("preparationInstructions");
            
            boolean success = emailService.sendRequestScheduledEmail(
                toEmail, userName, requestId, deviceType, scheduledDate, 
                timeSlot, pickupAddress, preparationInstructions
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Request scheduled email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send request scheduled email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send pickup person assigned email
     */
    @PostMapping("/pickup-person-assigned")
    public ResponseEntity<Map<String, Object>> sendPickupPersonAssignedEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String pickupPersonName = request.get("pickupPersonName");
            String pickupPersonPhone = request.get("pickupPersonPhone");
            String pickupPersonEmail = request.get("pickupPersonEmail");
            String scheduledDate = request.get("scheduledDate");
            String timeSlot = request.get("timeSlot");
            String pickupAddress = request.get("pickupAddress");
            String specialInstructions = request.get("specialInstructions");
            
            boolean success = emailService.sendPickupPersonAssignedEmail(
                toEmail, userName, requestId, deviceType, pickupPersonName, 
                pickupPersonPhone, pickupPersonEmail, scheduledDate, timeSlot, 
                pickupAddress, specialInstructions
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Pickup person assigned email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send pickup person assigned email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send pickup OTP email
     */
    @PostMapping("/pickup-otp")
    public ResponseEntity<Map<String, Object>> sendPickupOTPEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String otpCode = request.get("otpCode");
            String pickupPersonName = request.get("pickupPersonName");
            String estimatedArrival = request.get("estimatedArrival");
            String contactNumber = request.get("contactNumber");
            
            boolean success = emailService.sendPickupOTPEmail(
                toEmail, userName, requestId, otpCode, pickupPersonName, 
                estimatedArrival, contactNumber
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Pickup OTP email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send pickup OTP email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send pickup completed email
     */
    @PostMapping("/pickup-completed")
    public ResponseEntity<Map<String, Object>> sendPickupCompletedEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String pickupDate = request.get("pickupDate");
            String pickupPersonName = request.get("pickupPersonName");
            String itemsCollected = request.get("itemsCollected");
            String recyclingCertificate = request.get("recyclingCertificate");
            String environmentalImpact = request.get("environmentalImpact");
            String feedbackUrl = request.get("feedbackUrl");
            
            boolean success = emailService.sendPickupCompletedEmail(
                toEmail, userName, requestId, deviceType, pickupDate, 
                pickupPersonName, itemsCollected, recyclingCertificate, 
                environmentalImpact, feedbackUrl
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Pickup completed email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send pickup completed email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Test email configuration
     */
    @GetMapping("/test")
    public ResponseEntity<Map<String, Object>> testEmailConfiguration() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // Send a simple test email
            boolean success = emailService.sendSimpleOtpEmail(
                "test@example.com", 
                "Email Configuration Test", 
                "This is a test email to verify email configuration is working properly."
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Email configuration test successful");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Email configuration test failed");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Email configuration error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }


    /**
     * Test pickup person assignment notification email
     */
    @PostMapping("/test-pickup-notification")
    public ResponseEntity<Map<String, Object>> testPickupNotification() {
        Map<String, Object> response = new HashMap<>();
        
        try {
            boolean success = emailService.sendPickupPersonAssignmentNotification(
                "pickup@example.com",
                "Test Pickup Person",
                "TEST001",
                "Test User",
                "+1234567890",
                "testuser@example.com",
                "Laptop",
                "Dell",
                "Inspiron",
                "123 Test Street, Test City",
                "2024-01-22",
                "10:00 AM - 12:00 PM",
                "Please call before arrival"
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Pickup person notification test email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send pickup person notification test email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending test email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send general notification email
     */
    @PostMapping("/notification")
    public ResponseEntity<Map<String, Object>> sendNotificationEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String toEmail = request.get("toEmail");
            String subject = request.get("subject");
            String content = request.get("content");
            
            boolean success = emailService.sendSimpleOtpEmail(toEmail, subject, content);
            
            if (success) {
                response.put("success", true);
                response.put("message", "Notification email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send notification email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send admin notification email when new request is created
     */
    @PostMapping("/admin-new-request")
    public ResponseEntity<Map<String, Object>> sendAdminNewRequestNotification(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String adminEmail = request.get("adminEmail");
            String userName = request.get("userName");
            String userEmail = request.get("userEmail");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String brand = request.get("brand");
            String model = request.get("model");
            String condition = request.get("condition");
            String pickupAddress = request.get("pickupAddress");
            String submittedDate = request.get("submittedDate");
            String userPhone = request.get("userPhone");
            
            boolean success = emailService.sendAdminNewRequestNotification(
                adminEmail, userName, userEmail, requestId, deviceType, 
                brand, model, condition, pickupAddress, submittedDate, userPhone
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Admin notification email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send admin notification email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Send pickup person assignment notification email
     */
    @PostMapping("/pickup-person-notification")
    public ResponseEntity<Map<String, Object>> sendPickupPersonAssignmentNotification(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String pickupPersonEmail = request.get("pickupPersonEmail");
            String pickupPersonName = request.get("pickupPersonName");
            String requestId = request.get("requestId");
            String userName = request.get("userName");
            String userPhone = request.get("userPhone");
            String userEmail = request.get("userEmail");
            String deviceType = request.get("deviceType");
            String brand = request.get("brand");
            String model = request.get("model");
            String pickupAddress = request.get("pickupAddress");
            String scheduledDate = request.get("scheduledDate");
            String timeSlot = request.get("timeSlot");
            String specialInstructions = request.get("specialInstructions");
            
            boolean success = emailService.sendPickupPersonAssignmentNotification(
                pickupPersonEmail, pickupPersonName, requestId, userName, userPhone, 
                deviceType, brand, model, pickupAddress, scheduledDate, timeSlot, 
                specialInstructions, userEmail
            );
            
            if (success) {
                response.put("success", true);
                response.put("message", "Pickup person notification email sent successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("success", false);
                response.put("message", "Failed to send pickup person notification email");
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
            }
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Test endpoint to check pickup person details in request response
     */
    @GetMapping("/test-pickup-person-details/{requestId}")
    public ResponseEntity<Map<String, Object>> testPickupPersonDetails(@PathVariable Long requestId) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            // This would normally be done through AdminRequestService, but for testing
            // let's create a simple test to see what data is available
            response.put("message", "Test endpoint for pickup person details");
            response.put("requestId", requestId);
            response.put("note", "Check the AdminRequestService.convertToAdminResponseDto method for pickup person details");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Test pickup status email sending for PICKED_UP and COMPLETED statuses
     */
    @PostMapping("/test-pickup-status")
    public ResponseEntity<Map<String, Object>> testPickupStatusEmail(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String userEmail = request.get("userEmail");
            String userName = request.get("userName");
            String requestId = request.get("requestId");
            String status = request.get("status");
            
            if (userEmail == null || userName == null || requestId == null || status == null) {
                response.put("success", false);
                response.put("message", "Missing required fields: userEmail, userName, requestId, status");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Create a test user and request for email testing
            User testUser = new User();
            testUser.setEmail(userEmail);
            testUser.setName(userName);
            
            EWasteRequest testRequest = new EWasteRequest();
            testRequest.setId(Long.parseLong(requestId));
            testRequest.setStatus(EWasteRequest.RequestStatus.valueOf(status));
            testRequest.setDeviceType("Test Device");
            testRequest.setBrand("Test Brand");
            testRequest.setModel("Test Model");
            testRequest.setPickupPersonnel("Test Pickup Person");
            testRequest.setPickupPersonEmail("pickup@example.com");
            testRequest.setScheduledDate(java.time.LocalDateTime.now());
            
            // Send the email using NotificationService
            notificationService.sendRequestStatusUpdateEmail(testUser, testRequest);
            
            response.put("success", true);
            response.put("message", "Test pickup status email sent successfully");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending test email: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    /**
     * Test admin notification email directly
     */
    @PostMapping("/test-admin-notification")
    public ResponseEntity<Map<String, Object>> testAdminNotification(@RequestBody Map<String, String> request) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            String adminEmail = request.get("adminEmail");
            String userName = request.get("userName");
            String userEmail = request.get("userEmail");
            String requestId = request.get("requestId");
            String deviceType = request.get("deviceType");
            String brand = request.get("brand");
            String model = request.get("model");
            String condition = request.get("condition");
            String pickupAddress = request.get("pickupAddress");
            String userPhone = request.get("userPhone");
            
            if (adminEmail == null || userName == null || userEmail == null || requestId == null) {
                response.put("success", false);
                response.put("message", "Missing required fields: adminEmail, userName, userEmail, requestId");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Send the admin notification email
            boolean emailSent = emailService.sendAdminNewRequestNotification(
                adminEmail,
                userName,
                userEmail,
                requestId,
                deviceType != null ? deviceType : "Test Device",
                brand != null ? brand : "Test Brand",
                model != null ? model : "Test Model",
                condition != null ? condition : "Good",
                pickupAddress != null ? pickupAddress : "Test Address",
                java.time.LocalDateTime.now().toString(),
                userPhone != null ? userPhone : "1234567890"
            );
            
            response.put("success", emailSent);
            response.put("message", emailSent ? "Admin notification email sent successfully" : "Failed to send admin notification email");
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error sending admin notification: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
