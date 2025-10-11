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
    
    // Explicit getter and setter methods to ensure compilation works
    public String getSessionId() {
        return sessionId;
    }
    
    public void setSessionId(String sessionId) {
        this.sessionId = sessionId;
    }
    
    public String getMessage() {
        return message;
    }
    
    public void setMessage(String message) {
        this.message = message;
    }
    
    public ChatMessage.MessageType getMessageType() {
        return messageType;
    }
    
    public void setMessageType(ChatMessage.MessageType messageType) {
        this.messageType = messageType;
    }
    
    public LocalDateTime getTimestamp() {
        return timestamp;
    }
    
    public void setTimestamp(LocalDateTime timestamp) {
        this.timestamp = timestamp;
    }
    
    public List<String> getSuggestions() {
        return suggestions;
    }
    
    public void setSuggestions(List<String> suggestions) {
        this.suggestions = suggestions;
    }
    
    public Object getAdditionalData() {
        return additionalData;
    }
    
    public void setAdditionalData(Object additionalData) {
        this.additionalData = additionalData;
    }
    
    public boolean isRequiresAction() {
        return requiresAction;
    }
    
    public void setRequiresAction(boolean requiresAction) {
        this.requiresAction = requiresAction;
    }
}
