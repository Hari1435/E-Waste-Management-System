package com.example.E_Waste.Management.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDashboardDto {
    private Long totalRequests;
    private Long pendingRequests;
    private Long approvedRequests;
    private Long inProgressRequests;
    private Long completedRequests;
    private Long rejectedRequests;
}