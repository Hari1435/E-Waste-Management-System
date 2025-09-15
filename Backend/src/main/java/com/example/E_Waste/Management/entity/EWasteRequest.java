package com.example.E_Waste.Management.entity;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;
import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "ewaste_requests")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class EWasteRequest {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    
    @NotBlank(message = "Device type is required")
    @Column(name = "device_type", nullable = false)
    private String deviceType;
    
    @NotBlank(message = "Brand is required")
    @Column(nullable = false)
    private String brand;
    
    @Column(name = "model")
    private String model;
    
    @NotNull(message = "Condition is required")
    @Column(nullable = false)
    private String condition;
    
    @Min(value = 1, message = "Quantity must be at least 1")
    @Column(nullable = false)
    private Integer quantity = 1;
    
    @Column(name = "pickup_address", nullable = false, columnDefinition = "TEXT")
    private String pickupAddress;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "has_data")
    private Boolean hasData = false;
    
    @Column(name = "data_wipe_required")
    private Boolean dataWipeRequired = false;
    
    @Column(name = "preferred_date")
    private LocalDate preferredDate;
    
    @Column(name = "time_slot")
    private String timeSlot;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RequestStatus status = RequestStatus.PENDING;
    
    @Column(name = "rejection_reason")
    private String rejectionReason;
    
    @Column(name = "scheduled_date")
    private LocalDateTime scheduledDate;
    
    @Column(name = "pickup_personnel")
    private String pickupPersonnel;
    
    @Column(name = "pickup_person_email")
    private String pickupPersonEmail;
    
    @Column(name = "admin_notes", columnDefinition = "TEXT")
    private String adminNotes;
    
    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "eWasteRequest", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<RequestImage> images;
    
    public enum DeviceCondition {
        WORKING("working"),
        PARTIALLY_WORKING("partially_working"),
        NOT_WORKING("not_working"),
        UNKNOWN("unknown");
        
        private final String value;
        
        DeviceCondition(String value) {
            this.value = value;
        }
        
        @JsonValue
        public String getValue() {
            return value;
        }
        
        @JsonCreator
        public static DeviceCondition fromValue(String value) {
            for (DeviceCondition condition : DeviceCondition.values()) {
                if (condition.value.equals(value)) {
                    return condition;
                }
            }
            throw new IllegalArgumentException("Unknown condition: " + value);
        }
    }
    
    public enum RequestStatus {
        PENDING, APPROVED, REJECTED, SCHEDULED, 
        STARTED_TO_USER, ON_THE_WAY_TO_USER, PICKED_UP, ON_THE_WAY_BACK, 
        COMPLETED, CANCELLED
    }
    
    public enum TimeSlot {
        MORNING("morning"),
        AFTERNOON("afternoon"),
        EVENING("evening");
        
        private final String value;
        
        TimeSlot(String value) {
            this.value = value;
        }
        
        @JsonValue
        public String getValue() {
            return value;
        }
        
        @JsonCreator
        public static TimeSlot fromValue(String value) {
            for (TimeSlot slot : TimeSlot.values()) {
                if (slot.value.equals(value)) {
                    return slot;
                }
            }
            throw new IllegalArgumentException("Unknown time slot: " + value);
        }
    }
}