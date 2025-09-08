package com.example.E_Waste.Management.entity;

public enum DeviceType {
    LAPTOP("Laptop"),
    DESKTOP("Desktop Computer"),
    MOBILE("Mobile Phone"),
    TABLET("Tablet"),
    TV("Television"),
    PRINTER("Printer"),
    SCANNER("Scanner"),
    MONITOR("Monitor"),
    KEYBOARD("Keyboard"),
    MOUSE("Mouse"),
    ROUTER("Router/Modem"),
    CAMERA("Digital Camera"),
    GAMING_CONSOLE("Gaming Console"),
    AUDIO_DEVICE("Audio Device"),
    BATTERY("Battery"),
    CHARGER("Charger/Adapter"),
    CABLE("Cables/Wires"),
    OTHER("Other Electronic Device");
    
    private final String displayName;
    
    DeviceType(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
    
    public String getValue() {
        return this.name().toLowerCase();
    }
    
    public static DeviceType fromValue(String value) {
        for (DeviceType type : DeviceType.values()) {
            if (type.name().equalsIgnoreCase(value) || 
                type.displayName.equalsIgnoreCase(value)) {
                return type;
            }
        }
        throw new IllegalArgumentException("Unknown device type: " + value);
    }
}