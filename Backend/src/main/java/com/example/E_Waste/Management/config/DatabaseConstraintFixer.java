package com.example.E_Waste.Management.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseConstraintFixer implements CommandLineRunner {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        try {
            // Drop the existing constraint that's blocking STARTED status
            jdbcTemplate.execute("ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check");
            
            // Add new constraint with all simplified status values
            jdbcTemplate.execute("ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check " +
                "CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', 'STARTED', 'PICKED_UP', 'COMPLETED', 'CANCELLED'))");
            
            System.out.println("✅ Database constraint fixed successfully - STARTED status is now allowed");
        } catch (Exception e) {
            System.out.println("⚠️ Constraint fix failed (might already be correct): " + e.getMessage());
        }
    }
}
