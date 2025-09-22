package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.entity.FAQ;
import com.example.E_Waste.Management.service.FAQService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/faq")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class FAQController {
    
    private final FAQService faqService;
    
    @GetMapping
    public ResponseEntity<List<FAQ>> getAllFAQs() {
        List<FAQ> faqs = faqService.getAllActiveFAQs();
        return ResponseEntity.ok(faqs);
    }
    
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getCategories() {
        List<String> categories = faqService.getAllCategories();
        return ResponseEntity.ok(categories);
    }
    
    @GetMapping("/category/{category}")
    public ResponseEntity<List<FAQ>> getFAQsByCategory(@PathVariable String category) {
        List<FAQ> faqs = faqService.getFAQsByCategory(category);
        return ResponseEntity.ok(faqs);
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<FAQ>> searchFAQs(@RequestParam String keyword,
                                               @RequestParam(required = false) String category) {
        List<FAQ> faqs;
        if (category != null && !category.isEmpty()) {
            faqs = faqService.searchFAQsByCategory(category, keyword);
        } else {
            faqs = faqService.searchFAQs(keyword);
        }
        return ResponseEntity.ok(faqs);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> getFAQById(@PathVariable Long id) {
        return faqService.getFAQById(id)
            .map(faq -> ResponseEntity.ok(faq))
            .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createFAQ(@Valid @RequestBody FAQ faq) {
        try {
            FAQ createdFAQ = faqService.createFAQ(faq);
            return ResponseEntity.ok(createdFAQ);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to create FAQ: " + e.getMessage()));
        }
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateFAQ(@PathVariable Long id, @Valid @RequestBody FAQ faq) {
        try {
            FAQ updatedFAQ = faqService.updateFAQ(id, faq);
            return ResponseEntity.ok(updatedFAQ);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to update FAQ: " + e.getMessage()));
        }
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteFAQ(@PathVariable Long id) {
        try {
            faqService.deleteFAQ(id);
            return ResponseEntity.ok(Map.of("message", "FAQ deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to delete FAQ: " + e.getMessage()));
        }
    }
    
    @PostMapping("/initialize")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> initializeFAQs() {
        try {
            faqService.initializeDefaultFAQs();
            return ResponseEntity.ok(Map.of("message", "Default FAQs initialized successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", "Failed to initialize FAQs: " + e.getMessage()));
        }
    }
}
