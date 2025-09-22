-- Create request_images table for storing e-waste request images
CREATE TABLE IF NOT EXISTS request_images (
    id BIGSERIAL PRIMARY KEY,
    request_id BIGINT NOT NULL,
    image_path VARCHAR(500) NOT NULL,
    original_filename VARCHAR(255),
    file_size BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    -- Foreign key constraint
    CONSTRAINT fk_request_images_request_id 
        FOREIGN KEY (request_id) 
        REFERENCES ewaste_requests(id) 
        ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_request_images_request_id ON request_images(request_id);
CREATE INDEX IF NOT EXISTS idx_request_images_created_at ON request_images(created_at);
