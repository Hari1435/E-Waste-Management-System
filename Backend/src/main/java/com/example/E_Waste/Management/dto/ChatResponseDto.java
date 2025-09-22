package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.ChatMessage;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatResponseDto {
    
    private String sessionId;
    private String message;
    private ChatMessage.MessageType messageType;
    private LocalDateTime timestamp;
    private List<String> suggestions; // Quick reply suggestions
    private Object additionalData; // FAQ data, status info, etc.
    private boolean requiresAction; // If user needs to take an action
}
