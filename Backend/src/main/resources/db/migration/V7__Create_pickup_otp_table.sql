-- Create pickup_otps table for OTP verification during pickup
CREATE TABLE pickup_otps (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT NOT NULL,
    pickup_person_id BIGINT NOT NULL,
    otp_code VARCHAR(6) NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    user_phone_number VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    is_expired BOOLEAN NOT NULL DEFAULT FALSE,
    used_at TIMESTAMP NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'USED', 'EXPIRED', 'CANCELLED')),
    
    -- Foreign key constraints
    CONSTRAINT fk_pickup_otp_request FOREIGN KEY (request_id) REFERENCES ewaste_requests(id) ON DELETE CASCADE,
    CONSTRAINT fk_pickup_otp_pickup_person FOREIGN KEY (pickup_person_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX idx_pickup_otp_request_pickup ON pickup_otps(request_id, pickup_person_id);
CREATE INDEX idx_pickup_otp_code_request ON pickup_otps(otp_code, request_id);
CREATE INDEX idx_pickup_otp_status ON pickup_otps(status);
CREATE INDEX idx_pickup_otp_expires ON pickup_otps(expires_at);
CREATE INDEX idx_pickup_otp_user_email ON pickup_otps(user_email);

-- Add comments for documentation
COMMENT ON TABLE pickup_otps IS 'Stores OTP codes for pickup verification to ensure secure handover of e-waste devices';
