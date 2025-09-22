-- Combine first_name and last_name into full_name for pickup_persons table
-- Check if we need to do the migration (only if first_name and last_name exist)
DO $$
BEGIN
    -- Check if first_name column exists
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'pickup_persons' AND column_name = 'first_name') THEN
        
        -- Add the new full_name column (nullable initially)
        ALTER TABLE pickup_persons ADD COLUMN IF NOT EXISTS full_name VARCHAR(100);
        
        -- Update existing records to combine first_name and last_name
        UPDATE pickup_persons 
        SET full_name = TRIM(CONCAT(COALESCE(first_name, ''), ' ', COALESCE(last_name, '')))
        WHERE full_name IS NULL AND (first_name IS NOT NULL OR last_name IS NOT NULL);
        
        -- Set default value for any remaining NULL records
        UPDATE pickup_persons 
        SET full_name = 'Unknown User'
        WHERE full_name IS NULL OR full_name = '';
        
        -- Now make full_name NOT NULL after data migration
        ALTER TABLE pickup_persons ALTER COLUMN full_name SET NOT NULL;
        
        -- Drop the old columns
        ALTER TABLE pickup_persons DROP COLUMN first_name;
        ALTER TABLE pickup_persons DROP COLUMN last_name;
        
    END IF;
END $$;
