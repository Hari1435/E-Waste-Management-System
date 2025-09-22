package com.example.E_Waste.Management.config;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class StartupConfig implements CommandLineRunner {

    @Autowired
    private UserService userService;

    @Override
    public void run(String... args) throws Exception {
        createDefaultAdminUser();
    }

    private void createDefaultAdminUser() {
        try {
            String adminEmail = "ahsk321@gmail.com";
            
            // Check if admin user already exists
            if (userService.findByEmail(adminEmail).isEmpty()) {
                System.out.println("🔧 Creating default admin user: " + adminEmail);
                
                // Create the admin user
                User admin = userService.createAdminUser(
                    "System Administrator",
                    adminEmail,
                    "admin123"  // Default password - should be changed after first login
                );
                
                System.out.println("✅ Default admin user created successfully!");
                System.out.println("📧 Email: " + adminEmail);
                System.out.println("🔑 Password: admin123");
                System.out.println("⚠️  Please change the password after first login for security!");
                
            } else {
                System.out.println("✅ Admin user already exists: " + adminEmail);
            }
            
        } catch (Exception e) {
            System.err.println("❌ Failed to create default admin user: " + e.getMessage());
            // Don't throw exception to prevent application startup failure
        }
    }
}
