-- Add new profile fields to pickup_persons table if they don't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'address') THEN
        ALTER TABLE pickup_persons ADD COLUMN address VARCHAR(500);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'emergency_contact') THEN
        ALTER TABLE pickup_persons ADD COLUMN emergency_contact VARCHAR(100);
    END IF;
    
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'pickup_persons' AND column_name = 'emergency_phone') THEN
        ALTER TABLE pickup_persons ADD COLUMN emergency_phone VARCHAR(15);
    END IF;
END $$;

-- Add comments for documentation
DO $$
BEGIN
    EXECUTE 'COMMENT ON COLUMN pickup_persons.address IS ''Pickup person residential address''';
    EXECUTE 'COMMENT ON COLUMN pickup_persons.emergency_contact IS ''Emergency contact person name''';
    EXECUTE 'COMMENT ON COLUMN pickup_persons.emergency_phone IS ''Emergency contact phone number''';
EXCEPTION
    WHEN OTHERS THEN NULL; -- Ignore errors if columns don't exist
END $$;
