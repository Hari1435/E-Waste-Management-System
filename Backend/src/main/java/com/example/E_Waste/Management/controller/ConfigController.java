package com.example.E_Waste.Management.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/config")
@CrossOrigin(origins = "http://localhost:5173")
public class ConfigController {

    @Value("${geoapify.api.key:}")
    private String geoapifyApiKey;

    @GetMapping("/geoapify-key")
    public ResponseEntity<Map<String, String>> getGeoapifyApiKey() {
        Map<String, String> response = new HashMap<>();
        response.put("apiKey", geoapifyApiKey);
        return ResponseEntity.ok(response);
    }
}
