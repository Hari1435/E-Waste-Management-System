package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.dto.ChatMessageDto;
import com.example.E_Waste.Management.dto.ChatRequestDto;
import com.example.E_Waste.Management.dto.ChatResponseDto;
import com.example.E_Waste.Management.security.UserPrincipal;
import com.example.E_Waste.Management.service.ChatbotService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chatbot")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ChatbotController {
    
    private final ChatbotService chatbotService;
    
    @PostMapping("/message")
    public ResponseEntity<?> sendMessage(@Valid @RequestBody ChatRequestDto request, 
                                       Authentication authentication) {
        try {
            Long userId = null;
            if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
                UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
                userId = userPrincipal.getId();
            }
            
            ChatResponseDto response = chatbotService.processMessage(request, userId);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to process message: " + e.getMessage()));
        }
    }
    
    @GetMapping("/history/{sessionId}")
    public ResponseEntity<?> getChatHistory(@PathVariable String sessionId,
                                          Authentication authentication) {
        try {
            Long userId = null;
            if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
                UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
                userId = userPrincipal.getId();
            }
            
            List<ChatMessageDto> history = chatbotService.getChatHistory(sessionId, userId);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to retrieve chat history: " + e.getMessage()));
        }
    }
    
    @PostMapping("/session/start")
    public ResponseEntity<?> startSession(Authentication authentication) {
        try {
            Long userId = null;
            if (authentication != null && authentication.getPrincipal() instanceof UserPrincipal) {
                UserPrincipal userPrincipal = (UserPrincipal) authentication.getPrincipal();
                userId = userPrincipal.getId();
            }
            
            // Generate a new session ID
            String sessionId = java.util.UUID.randomUUID().toString();
            
            // Send initial greeting
            ChatRequestDto initialRequest = new ChatRequestDto();
            initialRequest.setSessionId(sessionId);
            initialRequest.setMessage("hello");
            
            ChatResponseDto response = chatbotService.processMessage(initialRequest, userId);
            return ResponseEntity.ok(Map.of(
                "sessionId", sessionId,
                "initialMessage", response
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to start chat session: " + e.getMessage()));
        }
    }
}
