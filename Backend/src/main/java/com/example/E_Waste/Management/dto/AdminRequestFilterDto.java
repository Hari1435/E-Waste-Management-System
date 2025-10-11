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
    
    // Explicit getter and setter methods to ensure compilation works
    public EWasteRequest.RequestStatus getStatus() {
        return status;
    }
    
    public void setStatus(EWasteRequest.RequestStatus status) {
        this.status = status;
    }
    
    public String getDeviceType() {
        return deviceType;
    }
    
    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }
    
    public LocalDate getFromDate() {
        return fromDate;
    }
    
    public void setFromDate(LocalDate fromDate) {
        this.fromDate = fromDate;
    }
    
    public LocalDate getToDate() {
        return toDate;
    }
    
    public void setToDate(LocalDate toDate) {
        this.toDate = toDate;
    }
    
    public String getUserEmail() {
        return userEmail;
    }
    
    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }
    
    public String getPickupPersonnel() {
        return pickupPersonnel;
    }
    
    public void setPickupPersonnel(String pickupPersonnel) {
        this.pickupPersonnel = pickupPersonnel;
    }
    
    public int getPage() {
        return page;
    }
    
    public void setPage(int page) {
        this.page = page;
    }
    
    public int getSize() {
        return size;
    }
    
    public void setSize(int size) {
        this.size = size;
    }
    
    public String getSortBy() {
        return sortBy;
    }
    
    public void setSortBy(String sortBy) {
        this.sortBy = sortBy;
    }
    
    public String getSortDirection() {
        return sortDirection;
    }
    
    public void setSortDirection(String sortDirection) {
        this.sortDirection = sortDirection;
    }
}
