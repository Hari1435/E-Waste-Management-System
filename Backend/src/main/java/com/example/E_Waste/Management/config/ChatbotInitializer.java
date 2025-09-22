package com.example.E_Waste.Management.config;

import com.example.E_Waste.Management.service.FAQService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class ChatbotInitializer implements CommandLineRunner {
    
    private final FAQService faqService;
    
    @Override
    public void run(String... args) throws Exception {
        try {
            log.info("Initializing chatbot FAQ database...");
            faqService.initializeDefaultFAQs();
            log.info("Chatbot FAQ database initialized successfully");
        } catch (Exception e) {
            log.error("Failed to initialize chatbot FAQ database: {}", e.getMessage());
        }
    }
}
