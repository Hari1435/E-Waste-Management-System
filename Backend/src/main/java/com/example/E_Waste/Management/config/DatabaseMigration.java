package com.example.E_Waste.Management.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class DatabaseMigration implements CommandLineRunner {
    
    private static final Logger logger = LoggerFactory.getLogger(DatabaseMigration.class);
    
    @Autowired
    private JdbcTemplate jdbcTemplate;
    
    @Override
    public void run(String... args) throws Exception {
        try {
            updateRequestStatusConstraints();
        } catch (Exception e) {
            logger.error("Failed to update database constraints: {}", e.getMessage());
            // Don't fail startup, just log the error
        }
    }
    
    private void updateRequestStatusConstraints() {
        logger.info("Checking and updating request status constraints...");
        
        try {
            // Check if we're dealing with an enum type
            String checkEnumQuery = "SELECT COUNT(*) FROM pg_type WHERE typname = 'request_status'";
            Integer enumCount = jdbcTemplate.queryForObject(checkEnumQuery, Integer.class);
            
            if (enumCount != null && enumCount > 0) {
                // Handle enum type
                updateEnumType();
            } else {
                // Handle check constraint
                updateCheckConstraint();
            }
            
            logger.info("Successfully updated request status constraints");
            
        } catch (Exception e) {
            logger.warn("Could not update constraints automatically: {}", e.getMessage());
            logger.info("Manual database update may be required for new status values");
        }
    }
    
    private void updateEnumType() {
        logger.info("Updating request_status enum type...");
        
        String[] newValues = {"STARTED_TO_USER", "ON_THE_WAY_TO_USER", "PICKED_UP", "ON_THE_WAY_BACK"};
        
        for (String value : newValues) {
            try {
                // Check if enum value already exists
                String checkValueQuery = "SELECT COUNT(*) FROM pg_enum e " +
                    "JOIN pg_type t ON e.enumtypid = t.oid " +
                    "WHERE t.typname = 'request_status' AND e.enumlabel = ?";
                
                Integer valueCount = jdbcTemplate.queryForObject(checkValueQuery, Integer.class, value);
                
                if (valueCount == null || valueCount == 0) {
                    // Add new enum value
                    String addValueQuery = "ALTER TYPE request_status ADD VALUE '" + value + "'";
                    jdbcTemplate.execute(addValueQuery);
                    logger.info("Added enum value: {}", value);
                }
            } catch (Exception e) {
                logger.warn("Could not add enum value {}: {}", value, e.getMessage());
            }
        }
    }
    
    private void updateCheckConstraint() {
        logger.info("Updating check constraint...");
        
        try {
            // Check if check constraint exists
            String checkConstraintQuery = "SELECT COUNT(*) FROM information_schema.table_constraints " +
                "WHERE constraint_type = 'CHECK' AND table_name = 'ewaste_requests' " +
                "AND constraint_name LIKE '%status%'";
            
            Integer constraintCount = jdbcTemplate.queryForObject(checkConstraintQuery, Integer.class);
            
            if (constraintCount != null && constraintCount > 0) {
                // Drop existing constraint
                jdbcTemplate.execute("ALTER TABLE ewaste_requests DROP CONSTRAINT IF EXISTS ewaste_requests_status_check");
                
                // Add new constraint with all values
                String newConstraint = "ALTER TABLE ewaste_requests ADD CONSTRAINT ewaste_requests_status_check " +
                    "CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'SCHEDULED', " +
                    "'STARTED_TO_USER', 'ON_THE_WAY_TO_USER', 'PICKED_UP', 'ON_THE_WAY_BACK', " +
                    "'COMPLETED', 'CANCELLED'))";
                
                jdbcTemplate.execute(newConstraint);
                logger.info("Updated check constraint with new status values");
            }
        } catch (Exception e) {
            logger.warn("Could not update check constraint: {}", e.getMessage());
        }
    }
}
