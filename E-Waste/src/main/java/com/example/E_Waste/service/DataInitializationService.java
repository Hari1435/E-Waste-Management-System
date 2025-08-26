package com.example.E_Waste.service;

import com.example.E_Waste.entity.Role;
import com.example.E_Waste.entity.User;
import com.example.E_Waste.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class DataInitializationService implements CommandLineRunner {
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    
    @Override
    public void run(String... args) throws Exception {
        createAdminUser();
    }
    
    private void createAdminUser() {
        if (!userRepository.existsByEmail("admin@ewaste.com")) {
            User admin = new User();
            admin.setName("System Administrator");
            admin.setEmail("admin@ewaste.com");
            admin.setPhone("+1234567890");
            admin.setPassword(passwordEncoder.encode("Admin@123"));
            admin.setRoles(Set.of(Role.ADMIN, Role.USER));
            admin.setIsActive(true);
            admin.setIsEmailVerified(true);
            admin.setIsPhoneVerified(true);
            admin.setPickupAddress("Admin Office");
            
            userRepository.save(admin);
            log.info("Admin user created successfully with email: admin@ewaste.com and password: Admin@123");
        }
    }
}