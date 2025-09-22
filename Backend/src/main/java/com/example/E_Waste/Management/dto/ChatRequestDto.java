package com.example.E_Waste.Management.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatRequestDto {
    
    private String sessionId;
    private String message;
    private String context; // Additional context for the message
}
