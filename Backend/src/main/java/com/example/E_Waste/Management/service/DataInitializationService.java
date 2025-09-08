package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DataInitializationService implements CommandLineRunner {
    
    private static final Logger logger = LoggerFactory.getLogger(DataInitializationService.class);
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Value("${ADMIN_EMAIL:admin@ewaste.com}")
    private String adminEmail;
    
    @Value("${ADMIN_PASSWORD:admin123}")
    private String adminPassword;
    
    @Value("${ADMIN_NAME:System Administrator}")
    private String adminName;
    
    @Override
    public void run(String... args) throws Exception {
        logger.info("⚡ Initializing database data...");
        createDefaultAdmin();
        logger.info("✓ Database initialization completed!");
    }
    
    private void createDefaultAdmin() {
        try {
            if (!userRepository.existsByEmail(adminEmail)) {
                User admin = new User();
                admin.setName(adminName);
                admin.setEmail(adminEmail);
                admin.setPassword(passwordEncoder.encode(adminPassword));
                admin.setRole(User.Role.ADMIN);
                admin.setEmailVerified(true);
                admin.setPickupAddress("Admin Office, E-Waste Management System");
                
                User savedAdmin = userRepository.save(admin);
                logger.info("✓ Admin user created successfully with ID: {} and email: {}", savedAdmin.getId(), adminEmail);
                logger.warn("🔑 Admin Login - Email: {}, Password: {} (Please change immediately!)", adminEmail, adminPassword);
            } else {
                logger.info("✓ Admin user already exists with email: {}", adminEmail);
            }
        } catch (Exception e) {
            logger.error("✗ Failed to create admin user: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to initialize admin user", e);
        }
    }
}