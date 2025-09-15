package com.example.E_Waste.Management.dto;

import com.example.E_Waste.Management.entity.EWasteRequest;
import lombok.Data;

import java.time.LocalDate;

@Data
public class AdminRequestFilterDto {
    
    private EWasteRequest.RequestStatus status;
    
    private String deviceType;
    
    private LocalDate fromDate;
    
    private LocalDate toDate;
    
    private String userEmail;
    
    private String pickupPersonnel;
    
    private int page = 0;
    
    private int size = 10;
    
    private String sortBy = "createdAt";
    
    private String sortDirection = "DESC";
}
