-- Fix OTP verification table columns to match entity
DO $$
BEGIN
    -- Add verified column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'otp_verifications' AND column_name = 'verified') THEN
        ALTER TABLE otp_verifications ADD COLUMN verified BOOLEAN DEFAULT FALSE;
    END IF;
    
    -- Add verified_at column if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'otp_verifications' AND column_name = 'verified_at') THEN
        ALTER TABLE otp_verifications ADD COLUMN verified_at TIMESTAMP NULL;
    END IF;
    
    -- Add expires_at column if it doesn't exist (should already exist)
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'otp_verifications' AND column_name = 'expires_at') THEN
        ALTER TABLE otp_verifications ADD COLUMN expires_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP + INTERVAL '10 minutes';
    END IF;
    
    -- Update existing records
    UPDATE otp_verifications SET verified = COALESCE(is_used, FALSE) WHERE verified IS NULL;
    
    -- Remove is_used column if it exists (replaced by verified)
    IF EXISTS (SELECT 1 FROM information_schema.columns 
               WHERE table_name = 'otp_verifications' AND column_name = 'is_used') THEN
        ALTER TABLE otp_verifications DROP COLUMN is_used;
    END IF;
END $$;
