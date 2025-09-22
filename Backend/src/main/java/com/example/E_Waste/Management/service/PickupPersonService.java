package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.dto.PickupPersonRegistrationDto;
import com.example.E_Waste.Management.dto.PickupPersonResponseDto;
import com.example.E_Waste.Management.dto.PickupPersonProfileUpdateDto;
import com.example.E_Waste.Management.dto.AvailablePickupPersonDto;
import com.example.E_Waste.Management.dto.PickupAssignmentDto;
import com.example.E_Waste.Management.dto.AdminRequestResponseDto;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.entity.EWasteRequest;
import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.PickupPersonRepository;
import com.example.E_Waste.Management.repository.EWasteRequestRepository;
import com.example.E_Waste.Management.repository.UserRepository;
import com.example.E_Waste.Management.service.AdminRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PickupPersonService implements UserDetailsService {
    
    private final PickupPersonRepository pickupPersonRepository;
    private final EWasteRequestRepository eWasteRequestRepository;
    private final UserRepository userRepository;
    private final AdminRequestService adminRequestService;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return pickupPersonRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Pickup person not found with email: " + email));
    }
    
    @Transactional
    public PickupPersonResponseDto registerPickupPerson(PickupPersonRegistrationDto registrationDto, Long adminId) {
        // Check if email already exists
        if (pickupPersonRepository.existsByEmail(registrationDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        // Check if employee ID already exists
        if (pickupPersonRepository.existsByEmployeeId(registrationDto.getEmployeeId())) {
            throw new RuntimeException("Employee ID already exists");
        }
        
        // Store plain text password for email before encoding
        String plainTextPassword = registrationDto.getPassword();
        
        PickupPerson pickupPerson = new PickupPerson();
        pickupPerson.setFullName(registrationDto.getFullName());
        pickupPerson.setEmail(registrationDto.getEmail());
        pickupPerson.setPassword(passwordEncoder.encode(registrationDto.getPassword()));
        pickupPerson.setPhoneNumber(registrationDto.getPhoneNumber());
        pickupPerson.setEmployeeId(registrationDto.getEmployeeId());
        pickupPerson.setVehicleNumber(registrationDto.getVehicleNumber());
        pickupPerson.setLicenseNumber(registrationDto.getLicenseNumber());
        pickupPerson.setStatus(PickupPerson.PickupPersonStatus.ACTIVE);
        pickupPerson.setCreatedByAdminId(adminId);
        
        PickupPerson savedPickupPerson = pickupPersonRepository.save(pickupPerson);
        
        // Send welcome email with login credentials
        try {
            // Get admin name for the email
            String adminName = "Admin";
            if (adminId != null) {
                Optional<User> admin = userRepository.findById(adminId);
                if (admin.isPresent()) {
                    adminName = admin.get().getName();
                }
            }
            
            emailService.sendPickupPersonWelcomeEmail(
                savedPickupPerson.getEmail(),
                savedPickupPerson.getFullName(),
                plainTextPassword,
                savedPickupPerson.getEmployeeId(),
                savedPickupPerson.getPhoneNumber(),
                adminName
            );
        } catch (Exception e) {
            // Log the error but don't fail the registration
            System.err.println("Failed to send welcome email to pickup person: " + e.getMessage());
        }
        
        return PickupPersonResponseDto.fromEntity(savedPickupPerson);
    }
    
    public List<PickupPersonResponseDto> getAllPickupPersons() {
        return pickupPersonRepository.findAll()
                .stream()
                .map(PickupPersonResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    public List<PickupPersonResponseDto> getPickupPersonsByStatus(PickupPerson.PickupPersonStatus status) {
        return pickupPersonRepository.findByStatus(status)
                .stream()
                .map(PickupPersonResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    public List<PickupPersonResponseDto> searchPickupPersons(PickupPerson.PickupPersonStatus status, String search) {
        return pickupPersonRepository.findByStatusAndSearch(status, search)
                .stream()
                .map(PickupPersonResponseDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    public Optional<PickupPersonResponseDto> getPickupPersonById(Long id) {
        return pickupPersonRepository.findById(id)
                .map(PickupPersonResponseDto::fromEntity);
    }
    
    public Optional<PickupPersonResponseDto> getPickupPersonByEmail(String email) {
        return pickupPersonRepository.findByEmail(email)
                .map(PickupPersonResponseDto::fromEntity);
    }
    
    public Optional<PickupPerson> findByEmail(String email) {
        return pickupPersonRepository.findByEmail(email);
    }
    
    @Transactional
    public PickupPersonResponseDto updatePickupPersonStatus(Long id, PickupPerson.PickupPersonStatus status) {
        PickupPerson pickupPerson = pickupPersonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
        
        pickupPerson.setStatus(status);
        PickupPerson updatedPickupPerson = pickupPersonRepository.save(pickupPerson);
        return PickupPersonResponseDto.fromEntity(updatedPickupPerson);
    }
    
    @Transactional
    public void updateLastLogin(String email) {
        PickupPerson pickupPerson = pickupPersonRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
        
        pickupPerson.setLastLogin(LocalDateTime.now());
        pickupPersonRepository.save(pickupPerson);
    }
    
    @Transactional
    public PickupPersonResponseDto updatePickupPerson(Long id, PickupPersonRegistrationDto updateDto) {
        PickupPerson pickupPerson = pickupPersonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
        
        // Check if email is being changed and if new email already exists
        if (!pickupPerson.getEmail().equals(updateDto.getEmail()) && 
            pickupPersonRepository.existsByEmail(updateDto.getEmail())) {
            throw new RuntimeException("Email already exists");
        }
        
        // Check if employee ID is being changed and if new employee ID already exists
        if (!pickupPerson.getEmployeeId().equals(updateDto.getEmployeeId()) && 
            pickupPersonRepository.existsByEmployeeId(updateDto.getEmployeeId())) {
            throw new RuntimeException("Employee ID already exists");
        }
        
        pickupPerson.setFullName(updateDto.getFullName());
        pickupPerson.setEmail(updateDto.getEmail());
        pickupPerson.setPhoneNumber(updateDto.getPhoneNumber());
        pickupPerson.setEmployeeId(updateDto.getEmployeeId());
        pickupPerson.setVehicleNumber(updateDto.getVehicleNumber());
        pickupPerson.setLicenseNumber(updateDto.getLicenseNumber());
        
        // Only update password if provided
        if (updateDto.getPassword() != null && !updateDto.getPassword().isEmpty()) {
            pickupPerson.setPassword(passwordEncoder.encode(updateDto.getPassword()));
        }
        
        PickupPerson updatedPickupPerson = pickupPersonRepository.save(pickupPerson);
        return PickupPersonResponseDto.fromEntity(updatedPickupPerson);
    }
    
    @Transactional
    public void deletePickupPerson(Long id) {
        if (!pickupPersonRepository.existsById(id)) {
            throw new RuntimeException("Pickup person not found");
        }
        pickupPersonRepository.deleteById(id);
    }
    
    public List<AvailablePickupPersonDto> getAvailablePickupPersons(String workingArea) {
        List<PickupPerson> allPickupPersons = pickupPersonRepository.findByStatus(PickupPerson.PickupPersonStatus.ACTIVE);
        
        return allPickupPersons.stream()
                .filter(person -> workingArea == null || workingArea.isEmpty() || 
                                person.getWorkingArea() == null || 
                                person.getWorkingArea().toLowerCase().contains(workingArea.toLowerCase()))
                .map(AvailablePickupPersonDto::fromEntity)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public AdminRequestResponseDto assignPickupPerson(PickupAssignmentDto assignmentDto) {
        // Get pickup person and validate availability
        PickupPerson pickupPerson = pickupPersonRepository.findById(assignmentDto.getPickupPersonId())
                .orElseThrow(() -> new RuntimeException("Pickup person not found"));
        
        if (pickupPerson.getAvailabilityStatus() != PickupPerson.AvailabilityStatus.AVAILABLE) {
            throw new RuntimeException("Pickup person is not available");
        }
        
        if (pickupPerson.getCurrentAssignments() >= pickupPerson.getMaxAssignments()) {
            throw new RuntimeException("Pickup person has reached maximum assignments");
        }
        
        // Get the request
        EWasteRequest request = eWasteRequestRepository.findById(assignmentDto.getRequestId())
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        // Update request with pickup assignment
        request.setStatus(EWasteRequest.RequestStatus.SCHEDULED);
        request.setScheduledDate(assignmentDto.getScheduledDate());
        request.setPickupPersonnel(pickupPerson.getFullName());
        request.setPickupPersonEmail(pickupPerson.getEmail());
        request.setAdminNotes(assignmentDto.getAdminNotes());
        
        // Update pickup person assignment count
        pickupPerson.setCurrentAssignments(pickupPerson.getCurrentAssignments() + 1);
        if (pickupPerson.getCurrentAssignments() >= pickupPerson.getMaxAssignments()) {
            pickupPerson.setAvailabilityStatus(PickupPerson.AvailabilityStatus.BUSY);
        }
        
        eWasteRequestRepository.save(request);
        pickupPersonRepository.save(pickupPerson);
        
        // Convert to response DTO using AdminRequestService
        return adminRequestService.getRequestById(request.getId());
    }
    
    @Transactional
    public PickupPersonResponseDto updateAvailabilityStatus(Long id, PickupPerson.AvailabilityStatus availabilityStatus) {
        PickupPerson pickupPerson = pickupPersonRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pickup person not found with ID: " + id));
        
        pickupPerson.setAvailabilityStatus(availabilityStatus);
        PickupPerson savedPerson = pickupPersonRepository.save(pickupPerson);
        
        return PickupPersonResponseDto.fromEntity(savedPerson);
    }
    
    public long getActivePickupPersonsCount() {
        return pickupPersonRepository.countByStatus(PickupPerson.PickupPersonStatus.ACTIVE);
    }
    
    @Transactional
    public PickupPersonResponseDto updateProfile(String email, PickupPersonProfileUpdateDto profileDto) {
        PickupPerson pickupPerson = pickupPersonRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Pickup person not found with email: " + email));
        
        // Update profile fields
        pickupPerson.setFullName(profileDto.getFullName());
        pickupPerson.setPhoneNumber(profileDto.getPhoneNumber());
        pickupPerson.setVehicleNumber(profileDto.getVehicleNumber());
        pickupPerson.setLicenseNumber(profileDto.getLicenseNumber());
        pickupPerson.setAddress(profileDto.getAddress());
        pickupPerson.setEmergencyContact(profileDto.getEmergencyContact());
        pickupPerson.setEmergencyPhone(profileDto.getEmergencyPhone());
        pickupPerson.setUpdatedAt(LocalDateTime.now());
        
        PickupPerson savedPerson = pickupPersonRepository.save(pickupPerson);
        return PickupPersonResponseDto.fromEntity(savedPerson);
    }
}
