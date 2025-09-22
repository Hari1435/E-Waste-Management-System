package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.ChatMessageDto;
import com.example.E_Waste.Management.dto.ChatRequestDto;
import com.example.E_Waste.Management.dto.ChatResponseDto;
import com.example.E_Waste.Management.entity.*;
import com.example.E_Waste.Management.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatbotService {
    
    private final ChatMessageRepository chatMessageRepository;
    private final ChatSessionRepository chatSessionRepository;
    private final FAQRepository faqRepository;
    private final EWasteRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;
    
    @Transactional
    public ChatResponseDto processMessage(ChatRequestDto request, Long userId) {
        // Get or create session
        ChatSession session = getOrCreateSession(request.getSessionId(), userId);
        
        // Save user message
        ChatMessage userMessage = new ChatMessage();
        userMessage.setSessionId(session.getSessionId());
        userMessage.setUserId(userId);
        userMessage.setMessage(request.getMessage());
        userMessage.setSenderType(ChatMessage.SenderType.USER);
        userMessage.setMessageType(ChatMessage.MessageType.TEXT);
        chatMessageRepository.save(userMessage);
        
        // Process message and generate response
        ChatResponseDto response = generateResponse(request.getMessage(), session, userId);
        
        // Save bot response
        ChatMessage botMessage = new ChatMessage();
        botMessage.setSessionId(session.getSessionId());
        botMessage.setUserId(userId);
        botMessage.setMessage(response.getMessage());
        botMessage.setSenderType(ChatMessage.SenderType.BOT);
        botMessage.setMessageType(response.getMessageType());
        chatMessageRepository.save(botMessage);
        
        // Update session activity
        session.setLastActivity(LocalDateTime.now());
        chatSessionRepository.save(session);
        
        return response;
    }
    
    private ChatSession getOrCreateSession(String sessionId, Long userId) {
        return chatSessionRepository.findBySessionId(sessionId)
            .orElseGet(() -> {
                ChatSession newSession = new ChatSession();
                newSession.setSessionId(sessionId != null ? sessionId : UUID.randomUUID().toString());
                newSession.setUserId(userId);
                if (userId != null) {
                    userRepository.findById(userId).ifPresent(user -> 
                        newSession.setUserEmail(user.getEmail()));
                }
                newSession.setStatus(ChatSession.SessionStatus.ACTIVE);
                return chatSessionRepository.save(newSession);
            });
    }
    
    private ChatResponseDto generateResponse(String message, ChatSession session, Long userId) {
        String lowerMessage = message.toLowerCase().trim();
        
        // Check for greetings first
        if (isGreeting(lowerMessage)) {
            return createGreetingResponse(session.getSessionId());
        }
        
        // Handle specific user intents based on exact message matching
        if (lowerMessage.equals("submit new request") || lowerMessage.equals("new request")) {
            return handleFormAssistance(session.getSessionId());
        }
        
        if (lowerMessage.equals("view all my requests") || lowerMessage.equals("all requests")) {
            return handleViewAllRequests(session.getSessionId(), userId);
        }
        
        if (lowerMessage.equals("contact support") || lowerMessage.equals("support")) {
            return handleContactSupport(session.getSessionId());
        }
        
        // Check for form assistance requests
        if (isFormAssistance(lowerMessage)) {
            return handleFormAssistance(session.getSessionId());
        }
        
        // Check for navigation help requests
        if (isNavigationHelp(lowerMessage)) {
            return handleNavigationHelp(session.getSessionId());
        }
        
        // Check for status inquiries (more specific matching)
        if (isStatusInquiry(lowerMessage)) {
            return handleStatusInquiry(session.getSessionId(), userId);
        }
        
        // Search FAQs
        List<FAQ> matchingFAQs = faqRepository.findByKeywordSearch(message);
        if (!matchingFAQs.isEmpty()) {
            return handleFAQResponse(session.getSessionId(), matchingFAQs.get(0));
        }
        
        // Default response
        return createDefaultResponse(session.getSessionId());
    }
    
    private boolean isGreeting(String message) {
        String[] greetings = {"hello", "hi", "hey", "good morning", "good afternoon", "good evening"};
        return Arrays.stream(greetings).anyMatch(message::contains);
    }
    
    private boolean isStatusInquiry(String message) {
        // More specific status inquiry patterns
        return message.contains("check") && (message.contains("status") || message.contains("request")) ||
               message.contains("my request") ||
               message.contains("request status") ||
               message.contains("view all") && message.contains("request") ||
               message.equals("status") ||
               message.contains("track");
    }
    
    private boolean isFormAssistance(String message) {
        // More specific form assistance patterns
        return (message.contains("submit") || message.contains("new")) && message.contains("request") ||
               message.contains("help") && (message.contains("form") || message.contains("filling")) ||
               message.contains("create request") ||
               message.contains("fill out") ||
               message.equals("submit new request");
    }
    
    private boolean isNavigationHelp(String message) {
        // More specific navigation patterns
        return message.contains("navigate") ||
               message.contains("where") && (message.contains("find") || message.contains("page")) ||
               message.contains("how to") && (message.contains("go") || message.contains("access")) ||
               message.contains("dashboard") ||
               message.contains("profile") ||
               message.contains("help") && message.contains("navigation");
    }
    
    private ChatResponseDto createGreetingResponse(String sessionId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("Hello! I'm your E-Waste Management assistant. I can help you with:\n\n" +
                          "• Checking your request status\n" +
                          "• Filling out e-waste request forms\n" +
                          "• Navigating the system\n" +
                          "• Answering questions about our services\n\n" +
                          "How can I assist you today?");
        response.setMessageType(ChatMessage.MessageType.TEXT);
        response.setTimestamp(LocalDateTime.now());
        response.setSuggestions(Arrays.asList(
            "Check my request status",
            "Help with new request",
            "FAQ about pickup process",
            "Navigation help"
        ));
        return response;
    }
    
    private ChatResponseDto handleStatusInquiry(String sessionId, Long userId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessageType(ChatMessage.MessageType.STATUS_UPDATE);
        response.setTimestamp(LocalDateTime.now());
        
        if (userId != null) {
            List<EWasteRequest> userRequests = requestRepository.findByUserIdOrderByCreatedAtDesc(userId);
            if (!userRequests.isEmpty()) {
                EWasteRequest latestRequest = userRequests.get(0);
                response.setMessage(String.format(
                    "Here's your latest request status:\n\n" +
                    "Request #%d\n" +
                    "Status: %s\n" +
                    "Device: %s %s\n" +
                    "Submitted: %s\n\n" +
                    getStatusExplanation(latestRequest.getStatus()),
                    latestRequest.getId(),
                    formatStatus(latestRequest.getStatus()),
                    latestRequest.getBrand(),
                    latestRequest.getModel(),
                    latestRequest.getCreatedAt().toLocalDate()
                ));
                
                response.setSuggestions(Arrays.asList(
                    "View all my requests",
                    "Submit new request",
                    "Contact support"
                ));
            } else {
                response.setMessage("You don't have any e-waste requests yet. Would you like to submit a new request?");
                response.setSuggestions(Arrays.asList(
                    "Submit new request",
                    "Learn about accepted devices",
                    "FAQ about pickup process"
                ));
            }
        } else {
            response.setMessage("Please log in to check your request status. I can help you navigate to the login page.");
            response.setSuggestions(Arrays.asList("Help me login", "Create account"));
        }
        
        return response;
    }
    
    private ChatResponseDto handleFormAssistance(String sessionId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("I can help you fill out your e-waste request form! Here's what you'll need:\n\n" +
                          "📱 **Device Information:**\n" +
                          "• Device type (smartphone, laptop, etc.)\n" +
                          "• Brand and model\n" +
                          "• Condition (working, damaged, etc.)\n" +
                          "• Quantity\n\n" +
                          "📍 **Pickup Details:**\n" +
                          "• Your address\n" +
                          "• Preferred pickup date\n" +
                          "• Time slot\n\n" +
                          "🔒 **Data Security:**\n" +
                          "• Whether device contains personal data\n" +
                          "• If you need data wiping service\n\n" +
                          "Would you like me to guide you through each step or take you directly to the request form?");
        response.setMessageType(ChatMessage.MessageType.FORM_ASSISTANCE);
        response.setTimestamp(LocalDateTime.now());
        response.setSuggestions(Arrays.asList(
            "Go to request form",
            "Guide me step by step",
            "What devices are accepted?",
            "Data wiping info"
        ));
        
        // Add form assistance data
        Map<String, Object> formData = new HashMap<>();
        formData.put("formUrl", "/request-pickup");
        formData.put("steps", Arrays.asList(
            "Select device type",
            "Enter device details",
            "Provide pickup address",
            "Choose pickup date and time",
            "Review and submit"
        ));
        response.setAdditionalData(formData);
        response.setRequiresAction(true);
        
        return response;
    }
    
    private ChatResponseDto handleNavigationHelp(String sessionId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("Here's how to navigate our E-Waste Management System:\n\n" +
                          "🏠 **Dashboard** - View your requests and account summary\n" +
                          "📝 **New Request** - Submit e-waste pickup requests\n" +
                          "📋 **My Requests** - Track all your submissions\n" +
                          "👤 **Profile** - Manage your account settings\n" +
                          "❓ **Help** - Access FAQs and support\n\n" +
                          "What would you like to access?");
        response.setMessageType(ChatMessage.MessageType.NAVIGATION_HELP);
        response.setTimestamp(LocalDateTime.now());
        response.setSuggestions(Arrays.asList(
            "Go to Dashboard",
            "Submit New Request",
            "View My Requests",
            "Update Profile"
        ));
        
        // Add navigation data
        Map<String, Object> navData = new HashMap<>();
        navData.put("routes", Arrays.asList(
            Map.of("name", "Dashboard", "url", "/dashboard", "icon", "🏠"),
            Map.of("name", "New Request", "url", "/request-pickup", "icon", "📝"),
            Map.of("name", "My Requests", "url", "/my-requests", "icon", "📋"),
            Map.of("name", "Profile", "url", "/profile", "icon", "👤"),
            Map.of("name", "Help", "url", "/help", "icon", "❓")
        ));
        response.setAdditionalData(navData);
        response.setRequiresAction(true);
        
        return response;
    }
    
    private ChatResponseDto handleFAQResponse(String sessionId, FAQ faq) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("**" + faq.getQuestion() + "**\n\n" + faq.getAnswer());
        response.setMessageType(ChatMessage.MessageType.FAQ);
        response.setTimestamp(LocalDateTime.now());
        response.setAdditionalData(faq);
        response.setSuggestions(Arrays.asList(
            "More FAQs",
            "Contact support",
            "Submit request"
        ));
        return response;
    }
    
    private ChatResponseDto createDefaultResponse(String sessionId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("I'm not sure I understand that question. Here are some things I can help you with:\n\n" +
                          "• Check your request status\n" +
                          "• Help with form submission\n" +
                          "• Answer questions about our services\n" +
                          "• Navigate the system\n\n" +
                          "Try asking something like 'What's my request status?' or 'Help me submit a request'.");
        response.setMessageType(ChatMessage.MessageType.TEXT);
        response.setTimestamp(LocalDateTime.now());
        response.setSuggestions(Arrays.asList(
            "Check request status",
            "Help with new request",
            "View FAQs",
            "Navigation help"
        ));
        return response;
    }
    
    private ChatResponseDto handleViewAllRequests(String sessionId, Long userId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessageType(ChatMessage.MessageType.STATUS_UPDATE);
        response.setTimestamp(LocalDateTime.now());
        
        if (userId != null) {
            List<EWasteRequest> userRequests = requestRepository.findByUserIdOrderByCreatedAtDesc(userId);
            if (!userRequests.isEmpty()) {
                StringBuilder message = new StringBuilder("Here are all your e-waste requests:\n\n");
                
                for (int i = 0; i < Math.min(userRequests.size(), 5); i++) {
                    EWasteRequest request = userRequests.get(i);
                    message.append(String.format(
                        "**Request #%d**\n" +
                        "Status: %s\n" +
                        "Device: %s %s\n" +
                        "Submitted: %s\n\n",
                        request.getId(),
                        formatStatus(request.getStatus()),
                        request.getBrand(),
                        request.getModel() != null ? request.getModel() : "",
                        request.getCreatedAt().toLocalDate()
                    ));
                }
                
                if (userRequests.size() > 5) {
                    message.append(String.format("... and %d more requests", userRequests.size() - 5));
                }
                
                response.setMessage(message.toString());
                response.setSuggestions(Arrays.asList(
                    "Submit new request",
                    "Check latest status",
                    "Contact support"
                ));
            } else {
                response.setMessage("You don't have any e-waste requests yet. Would you like to submit your first request?");
                response.setSuggestions(Arrays.asList(
                    "Submit new request",
                    "Learn about accepted devices",
                    "FAQ about pickup process"
                ));
            }
        } else {
            response.setMessage("Please log in to view your requests. I can help you navigate to the login page.");
            response.setSuggestions(Arrays.asList("Help me login", "Create account"));
        }
        
        return response;
    }
    
    private ChatResponseDto handleContactSupport(String sessionId) {
        ChatResponseDto response = new ChatResponseDto();
        response.setSessionId(sessionId);
        response.setMessage("I can help you get in touch with our support team:\n\n" +
                          "📧 **Email Support:**\n" +
                          "support@ewaste.com\n\n" +
                          "📞 **Phone Support:**\n" +
                          "+1 (555) 123-4567\n" +
                          "Monday - Friday: 9 AM - 6 PM\n\n" +
                          "💬 **Live Chat:**\n" +
                          "Available on our website during business hours\n\n" +
                          "🎫 **Submit a Ticket:**\n" +
                          "For non-urgent issues, you can submit a support ticket through your dashboard.\n\n" +
                          "Is there anything specific I can help you with right now?");
        response.setMessageType(ChatMessage.MessageType.TEXT);
        response.setTimestamp(LocalDateTime.now());
        response.setSuggestions(Arrays.asList(
            "Submit support ticket",
            "FAQ",
            "Technical issues",
            "Billing questions"
        ));
        return response;
    }
    
    private String formatStatus(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case PENDING -> "Pending Review";
            case APPROVED -> "Approved";
            case REJECTED -> "Rejected";
            case SCHEDULED -> "Pickup Scheduled";
            case STARTED, PICKED_UP -> "Pickup in Progress";
            case COMPLETED -> "Completed";
            case CANCELLED -> "Cancelled";
        };
    }
    
    private String getStatusExplanation(EWasteRequest.RequestStatus status) {
        return switch (status) {
            case PENDING -> "Your request is being reviewed by our team.";
            case APPROVED -> "Your request has been approved and will be scheduled soon.";
            case REJECTED -> "Your request was rejected. Please check the rejection reason.";
            case SCHEDULED -> "A pickup has been scheduled. You'll receive details soon.";
            case STARTED, PICKED_UP -> "Our pickup person is on the way or collecting your items.";
            case COMPLETED -> "Your e-waste has been successfully collected!";
            case CANCELLED -> "Your request has been cancelled.";
        };
    }
    
    public List<ChatMessageDto> getChatHistory(String sessionId, Long userId) {
        List<ChatMessage> messages = chatMessageRepository.findBySessionIdOrderByCreatedAtAsc(sessionId);
        return messages.stream()
            .filter(msg -> userId == null || Objects.equals(msg.getUserId(), userId))
            .map(this::convertToDto)
            .collect(Collectors.toList());
    }
    
    private ChatMessageDto convertToDto(ChatMessage message) {
        ChatMessageDto dto = new ChatMessageDto();
        dto.setId(message.getId());
        dto.setSessionId(message.getSessionId());
        dto.setUserId(message.getUserId());
        dto.setMessage(message.getMessage());
        dto.setSenderType(message.getSenderType());
        dto.setMessageType(message.getMessageType());
        dto.setCreatedAt(message.getCreatedAt());
        dto.setMetadata(message.getMetadata());
        return dto;
    }
}
