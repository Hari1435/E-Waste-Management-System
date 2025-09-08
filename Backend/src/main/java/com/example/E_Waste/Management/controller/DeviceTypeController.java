package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.DeviceType;
import com.example.E_Waste.Management.entity.EWasteRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/device-types")
@CrossOrigin(origins = "http://localhost:5173")
public class DeviceTypeController {
    
    @GetMapping
    public ResponseEntity<Map<String, Object>> getDeviceTypes() {
        List<Map<String, String>> deviceTypes = Arrays.stream(DeviceType.values())
                .map(type -> {
                    Map<String, String> deviceType = new HashMap<>();
                    deviceType.put("value", type.name());
                    deviceType.put("label", type.getDisplayName());
                    return deviceType;
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", deviceTypes);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/conditions")
    public ResponseEntity<Map<String, Object>> getDeviceConditions() {
        List<Map<String, String>> conditions = Arrays.stream(EWasteRequest.DeviceCondition.values())
                .map(condition -> {
                    Map<String, String> conditionMap = new HashMap<>();
                    conditionMap.put("value", condition.getValue());
                    conditionMap.put("label", formatConditionLabel(condition.getValue()));
                    return conditionMap;
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", conditions);
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/time-slots")
    public ResponseEntity<Map<String, Object>> getTimeSlots() {
        List<Map<String, String>> timeSlots = Arrays.stream(EWasteRequest.TimeSlot.values())
                .map(slot -> {
                    Map<String, String> slotMap = new HashMap<>();
                    slotMap.put("value", slot.getValue());
                    slotMap.put("label", formatTimeSlotLabel(slot.getValue()));
                    return slotMap;
                })
                .collect(Collectors.toList());
        
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("data", timeSlots);
        
        return ResponseEntity.ok(response);
    }
    
    private String formatConditionLabel(String condition) {
        switch (condition) {
            case "working":
                return "Working";
            case "partially_working":
                return "Partially Working";
            case "not_working":
                return "Not Working";
            case "unknown":
                return "Unknown";
            default:
                return condition;
        }
    }
    
    private String formatTimeSlotLabel(String timeSlot) {
        switch (timeSlot) {
            case "morning":
                return "Morning (9 AM - 12 PM)";
            case "afternoon":
                return "Afternoon (12 PM - 5 PM)";
            case "evening":
                return "Evening (5 PM - 8 PM)";
            default:
                return timeSlot;
        }
    }
}