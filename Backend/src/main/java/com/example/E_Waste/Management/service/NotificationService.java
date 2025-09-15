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
            
            // Add pickup person details if pickup is scheduled and pickup person email is available
            if (request.getStatus() == EWasteRequest.RequestStatus.SCHEDULED && 
                request.getPickupPersonEmail() != null) {
                Optional<PickupPerson> pickupPersonOpt = pickupPersonRepository.findByEmail(request.getPickupPersonEmail());
                if (pickupPersonOpt.isPresent()) {
                    PickupPerson pickupPerson = pickupPersonOpt.get();
                    context.setVariable("pickupPersonName", pickupPerson.getFirstName() + " " + pickupPerson.getLastName());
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
            
            String htmlContent = templateEngine.process(getEmailTemplate(request.getStatus()), context);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
            log.info("✅ Status update email sent to user: {}", user.getEmail());
            
        } catch (MessagingException e) {
            log.error("❌ Failed to send status update email to user: {}", user.getEmail(), e);
        }
    }
    
    private String getEmailSubject(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case APPROVED -> "✅ Your E-Waste Request has been Approved";
            case REJECTED -> "❌ Your E-Waste Request has been Rejected";
            case SCHEDULED -> "📅 Your E-Waste Pickup has been Scheduled";
            case STARTED_TO_USER -> "🚛 Pickup Person Started Journey to Your Location";
            case ON_THE_WAY_TO_USER -> "🚚 Pickup Person is On the Way to You";
            case PICKED_UP -> "📦 Your E-Waste Items have been Picked Up";
            case ON_THE_WAY_BACK -> "🚛 Pickup Person is Returning with Your Items";
            case COMPLETED -> "✅ Your E-Waste Pickup has been Completed";
            case CANCELLED -> "❌ Your E-Waste Request has been Cancelled";
            default -> "📋 E-Waste Request Status Update";
        };
    }
    
    private String getEmailTemplate(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case APPROVED -> "request-approved";
            case REJECTED -> "request-rejected";
            case SCHEDULED -> "request-scheduled";
            case STARTED_TO_USER -> "pickup-started";
            case ON_THE_WAY_TO_USER -> "pickup-on-way-to-user";
            case PICKED_UP -> "pickup-picked-up";
            case ON_THE_WAY_BACK -> "pickup-on-way-back";
            case COMPLETED -> "request-completed";
            case CANCELLED -> "request-cancelled";
            default -> "status-update";
        };
    }
}
