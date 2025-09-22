-- Fix pickup_persons table structure to match entity
DO $$
BEGIN
    -- Add full_name column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'full_name') THEN
        ALTER TABLE pickup_persons ADD COLUMN full_name VARCHAR(100);
        
        -- Migrate data from first_name and last_name to full_name
        UPDATE pickup_persons 
        SET full_name = CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, ''))
        WHERE full_name IS NULL;
        
        -- Make full_name NOT NULL after data migration
        ALTER TABLE pickup_persons ALTER COLUMN full_name SET NOT NULL;
    END IF;
    
    -- Add last_login column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'last_login') THEN
        ALTER TABLE pickup_persons ADD COLUMN last_login TIMESTAMP NULL;
    END IF;
    
    -- Add updated_at column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'updated_at') THEN
        ALTER TABLE pickup_persons ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
    END IF;
    
    -- Drop first_name and last_name columns if they exist (after full_name is populated)
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'pickup_persons' AND column_name = 'first_name') THEN
        ALTER TABLE pickup_persons DROP COLUMN first_name;
    END IF;
    
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'pickup_persons' AND column_name = 'last_name') THEN
        ALTER TABLE pickup_persons DROP COLUMN last_name;
    END IF;
    
    -- Ensure all existing records have updated_at set
    UPDATE pickup_persons SET updated_at = COALESCE(updated_at, created_at, CURRENT_TIMESTAMP) 
    WHERE updated_at IS NULL;
    
END $$;
