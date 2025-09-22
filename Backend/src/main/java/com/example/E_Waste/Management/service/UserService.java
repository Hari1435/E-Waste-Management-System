package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.UserProfileDto;
import com.example.E_Waste.Management.dto.UserRegistrationDto;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class UserService {
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;
    
    @Autowired
    private OtpService otpService;
    
    @Autowired
    private EmailService emailService;
    
    public User registerUser(UserRegistrationDto registrationDto) {
        if (userRepository.existsByEmail(registrationDto.getEmail())) {
            throw new RuntimeException("Email is already in use!");
        }
        
        // Check if email has been verified with OTP
        if (!otpService.hasVerifiedRegistrationOtp(registrationDto.getEmail())) {
            throw new RuntimeException("Email verification required! Please verify your email with OTP before registering.");
        }
        
        if (registrationDto.getPhone() != null && userRepository.existsByPhone(registrationDto.getPhone())) {
            throw new RuntimeException("Phone number is already in use!");
        }
        
        User user = new User();
        user.setName(registrationDto.getName());
        user.setEmail(registrationDto.getEmail());
        user.setPhone(registrationDto.getPhone());
        user.setPassword(passwordEncoder.encode(registrationDto.getPassword()));
        user.setPickupAddress(registrationDto.getPickupAddress());
        user.setRole(User.Role.USER); // Only USER role can be registered via API
        user.setEmailVerified(true); // Mark as verified since OTP was verified
        
        User savedUser = userRepository.save(user);
        
        // Send welcome email asynchronously
        try {
            emailService.sendUserWelcomeEmail(savedUser.getEmail(), savedUser.getName());
            System.out.println("✅ Welcome email triggered for user: " + savedUser.getEmail());
        } catch (Exception e) {
            System.err.println("⚠️ Welcome email failed for user: " + savedUser.getEmail() + ", Error: " + e.getMessage());
            // Don't fail the registration if email fails
        }
        
        return savedUser;
    }
    
    // Method to create admin user (for database seeding or manual creation)
    public User createAdminUser(String name, String email, String password) {
        if (userRepository.existsByEmail(email)) {
            throw new RuntimeException("Email is already in use!");
        }
        
        User admin = new User();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(passwordEncoder.encode(password));
        admin.setRole(User.Role.ADMIN);
        admin.setEmailVerified(true); // Admin accounts are pre-verified
        
        return userRepository.save(admin);
    }
    
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }
    
    public User updateProfile(Long userId, UserProfileDto profileDto) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        // Check if email is being changed and if it's already in use
        if (!user.getEmail().equals(profileDto.getEmail()) && 
            userRepository.existsByEmail(profileDto.getEmail())) {
            throw new RuntimeException("Email is already in use!");
        }
        
        // Check if phone is being changed and if it's already in use
        if (profileDto.getPhone() != null && 
            !profileDto.getPhone().equals(user.getPhone()) && 
            userRepository.existsByPhone(profileDto.getPhone())) {
            throw new RuntimeException("Phone number is already in use!");
        }
        
        user.setName(profileDto.getName());
        user.setEmail(profileDto.getEmail());
        user.setPhone(profileDto.getPhone());
        user.setPickupAddress(profileDto.getPickupAddress());
        
        return userRepository.save(user);
    }
    
    public UserProfileDto getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        UserProfileDto profileDto = new UserProfileDto();
        profileDto.setId(user.getId());
        profileDto.setName(user.getName());
        profileDto.setEmail(user.getEmail());
        profileDto.setPhone(user.getPhone());
        profileDto.setPickupAddress(user.getPickupAddress());
        profileDto.setProfilePicture(user.getProfilePicture());
        profileDto.setEmailVerified(user.getEmailVerified());
        profileDto.setPhoneVerified(user.getPhoneVerified());
        
        return profileDto;
    }
    
    public User updateProfileImage(Long userId, String imageUrl) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setProfilePicture(imageUrl);
        return userRepository.save(user);
    }
    
    // Admin user management methods
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
    
    public User updateUserStatus(Long userId, boolean isActive) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
        
        user.setActive(isActive);
        return userRepository.save(user);
    }
    
    public User findById(Long userId) {
        return userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("User not found"));
    }
    
    public List<User> findAllAdmins() {
        // Search for users with ADMIN role (enum is stored as string)
        List<User> admins = userRepository.findByRole("ADMIN");
        System.out.println("🔍 Searching for admins - found " + admins.size() + " admin users");
        if (!admins.isEmpty()) {
            System.out.println("📧 Admin emails found: " + admins.stream().map(User::getEmail).toList());
        }
        return admins;
    }
}