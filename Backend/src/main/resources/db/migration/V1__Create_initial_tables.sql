-- Create initial tables for E-Waste Management System

-- Create users table
CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(15) UNIQUE,
    password VARCHAR(255) NOT NULL,
    pickup_address TEXT,
    profile_picture VARCHAR(500),
    role VARCHAR(20) NOT NULL DEFAULT 'USER',
    email_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create device_types table
CREATE TABLE device_types (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create device_conditions table
CREATE TABLE device_conditions (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create time_slots table
CREATE TABLE time_slots (
    id BIGSERIAL PRIMARY KEY,
    slot_time VARCHAR(20) NOT NULL UNIQUE,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create ewaste_requests table
CREATE TABLE ewaste_requests (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_type VARCHAR(100) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    device_condition VARCHAR(50) NOT NULL,
    purchase_year INTEGER,
    quantity INTEGER NOT NULL DEFAULT 1,
    pickup_address TEXT NOT NULL,
    preferred_time_slot VARCHAR(20),
    additional_notes TEXT,
    image_urls TEXT[],
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    admin_notes TEXT,
    scheduled_date TIMESTAMP,
    pickup_personnel VARCHAR(255),
    pickup_person_email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create pickup_persons table
CREATE TABLE pickup_persons (
    id BIGSERIAL PRIMARY KEY,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone_number VARCHAR(15) NOT NULL,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    vehicle_number VARCHAR(20),
    license_number VARCHAR(50),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    availability_status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    current_assignments INTEGER DEFAULT 0,
    max_assignments INTEGER DEFAULT 5,
    working_area VARCHAR(255),
    created_by_admin_id BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_ewaste_requests_user_id ON ewaste_requests(user_id);
CREATE INDEX idx_ewaste_requests_status ON ewaste_requests(status);
CREATE INDEX idx_ewaste_requests_created_at ON ewaste_requests(created_at);
CREATE INDEX idx_pickup_persons_email ON pickup_persons(email);
CREATE INDEX idx_pickup_persons_employee_id ON pickup_persons(employee_id);
CREATE INDEX idx_pickup_persons_status ON pickup_persons(status);

-- Insert default device types
INSERT INTO device_types (name, description) VALUES
('Smartphone', 'Mobile phones and smartphones'),
('Laptop', 'Laptops and notebooks'),
('Desktop Computer', 'Desktop computers and workstations'),
('Tablet', 'Tablets and e-readers'),
('Television', 'TVs and monitors'),
('Printer', 'Printers and scanners'),
('Gaming Console', 'Gaming consoles and accessories'),
('Audio Equipment', 'Speakers, headphones, and audio devices'),
('Kitchen Appliances', 'Small kitchen electronic appliances'),
('Other Electronics', 'Other electronic devices');

-- Insert default device conditions
INSERT INTO device_conditions (name, description) VALUES
('Excellent', 'Like new, fully functional'),
('Good', 'Minor wear, fully functional'),
('Fair', 'Visible wear, mostly functional'),
('Poor', 'Significant wear, limited functionality'),
('Not Working', 'Does not power on or function');

-- Insert default time slots
INSERT INTO time_slots (slot_time) VALUES
('9:00 AM - 11:00 AM'),
('11:00 AM - 1:00 PM'),
('1:00 PM - 3:00 PM'),
('3:00 PM - 5:00 PM'),
('5:00 PM - 7:00 PM');
