package com.example.E_Waste.Management.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RequestImageDto {
    @NotBlank(message = "Image type is required")
    private String type;
    
    @NotBlank(message = "Image URL is required")
    private String url;
    
    private String label;
}
