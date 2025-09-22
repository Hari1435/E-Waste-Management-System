package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.repository.PickupPersonRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.time.format.DateTimeFormatter;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {
    
    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;
    private final PickupPersonRepository pickupPersonRepository;
    
    @Value("${spring.mail.username}")
    private String fromEmail;
    
    public void sendRequestStatusUpdateEmail(User user, EWasteRequest request) {
        try {
            log.info("Processing status update email for user {} with status {}", user.getEmail(), request.getStatus());
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(user.getEmail());
            helper.setSubject(getEmailSubject(request.getStatus()));
            
            Context context = new Context();
            context.setVariable("userName", user.getName());
            context.setVariable("requestId", request.getId());
            context.setVariable("deviceType", request.getDeviceType());
            context.setVariable("brand", request.getBrand());
            context.setVariable("model", request.getModel());
            context.setVariable("status", request.getStatus().toString());
            context.setVariable("rejectionReason", request.getRejectionReason());
            context.setVariable("scheduledDate", request.getScheduledDate() != null ? 
                request.getScheduledDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a")) : null);
            context.setVariable("pickupPersonnel", request.getPickupPersonnel());
            context.setVariable("adminNotes", request.getAdminNotes());
            
            // Add pickup person details if pickup person is assigned (for SCHEDULED, STARTED, PICKED_UP, COMPLETED statuses)
            if ((request.getStatus() == EWasteRequest.RequestStatus.SCHEDULED || 
                 request.getStatus() == EWasteRequest.RequestStatus.STARTED ||
                 request.getStatus() == EWasteRequest.RequestStatus.PICKED_UP ||
                 request.getStatus() == EWasteRequest.RequestStatus.COMPLETED) && 
                request.getPickupPersonEmail() != null) {
                Optional<PickupPerson> pickupPersonOpt = pickupPersonRepository.findByEmail(request.getPickupPersonEmail());
                if (pickupPersonOpt.isPresent()) {
                    PickupPerson pickupPerson = pickupPersonOpt.get();
                    context.setVariable("pickupPersonName", pickupPerson.getFullName());
                    context.setVariable("pickupPersonPhone", pickupPerson.getPhoneNumber());
                    context.setVariable("pickupPersonEmail", pickupPerson.getEmail());
                    context.setVariable("pickupPersonEmployeeId", pickupPerson.getEmployeeId());
                    context.setVariable("pickupPersonVehicle", pickupPerson.getVehicleNumber());
                } else {
                    // Fallback to basic pickup personnel name if pickup person not found
                    context.setVariable("pickupPersonName", request.getPickupPersonnel());
                    context.setVariable("pickupPersonPhone", "Contact admin for details");
                    context.setVariable("pickupPersonEmail", request.getPickupPersonEmail());
                    context.setVariable("pickupPersonEmployeeId", "N/A");
                    context.setVariable("pickupPersonVehicle", "N/A");
                }
            }
            
            String templateName = getEmailTemplate(request.getStatus());
            log.info("Using email template: {} for status: {}", templateName, request.getStatus());
            String htmlContent = templateEngine.process(templateName, context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("✅ Status update email sent to user: {}", user.getEmail());
            
        } catch (MessagingException e) {
            log.error("❌ Failed to send status update email to user: {}", user.getEmail(), e);
            throw new RuntimeException("Failed to send email", e);
        } catch (Exception e) {
            log.error("❌ Unexpected error sending status update email to user: {}", user.getEmail(), e);
            throw new RuntimeException("Failed to send email", e);
        }
    }
    
    private String getEmailSubject(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case APPROVED -> "✅ Your E-Waste Request has been Approved";
            case REJECTED -> "❌ Your E-Waste Request has been Rejected";
            case SCHEDULED -> "📅 Your E-Waste Pickup has been Scheduled";
            case STARTED -> "🚛 Pickup Person Started Journey to Your Location";
            case PICKED_UP -> "📦 Your E-Waste Items have been Picked Up";
            case COMPLETED -> "✅ Your E-Waste Pickup has been Completed";
            case CANCELLED -> "❌ Your E-Waste Request has been Cancelled";
            default -> "📋 E-Waste Request Status Update";
        };
    }
    
    private String getEmailTemplate(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case APPROVED -> "request-approved";
            case REJECTED -> "request-rejected-new";
            case SCHEDULED -> "request-scheduled";
            case STARTED -> "request-in-progress-new";
            case PICKED_UP -> "pickup-picked-up-new";
            case COMPLETED -> "request-completed-new";
            case CANCELLED -> "request-cancelled";
            default -> "status-update";
        };
    }
}
