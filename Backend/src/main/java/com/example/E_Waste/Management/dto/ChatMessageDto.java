package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.ChatMessage;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessageDto {
    
    private Long id;
    private String sessionId;
    private Long userId;
    private String message;
    private ChatMessage.SenderType senderType;
    private ChatMessage.MessageType messageType;
    private LocalDateTime createdAt;
    private String metadata;
}
