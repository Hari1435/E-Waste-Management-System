package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.entity.PickupPerson;
import com.example.E_Waste.Management.repository.UserRepository;
import com.example.E_Waste.Management.repository.PickupPersonRepository;
import com.example.E_Waste.Management.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    
    @Autowired
    UserRepository userRepository;
    
    @Autowired
    PickupPersonRepository pickupPersonRepository;
    
    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        System.out.println("🔍 Loading user by email: " + email);
        
        // First, try to find in User table
        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            System.out.println("✅ User found: " + user.getName() + " (ID: " + user.getId() + ")");
            System.out.println("🔑 Stored password hash starts with: " + 
                (user.getPassword() != null ? user.getPassword().substring(0, Math.min(10, user.getPassword().length())) + "..." : "null"));
            
            UserDetails userDetails = UserPrincipal.create(user);
            System.out.println("👤 UserDetails created for: " + userDetails.getUsername());
            return userDetails;
        }
        
        // If not found in User table, try PickupPerson table
        Optional<PickupPerson> pickupPersonOpt = pickupPersonRepository.findByEmail(email);
        if (pickupPersonOpt.isPresent()) {
            PickupPerson pickupPerson = pickupPersonOpt.get();
            System.out.println("✅ Pickup person found: " + pickupPerson.getFirstName() + " " + pickupPerson.getLastName() + " (ID: " + pickupPerson.getId() + ")");
            System.out.println("🔑 Stored password hash starts with: " + 
                (pickupPerson.getPassword() != null ? pickupPerson.getPassword().substring(0, Math.min(10, pickupPerson.getPassword().length())) + "..." : "null"));
            
            System.out.println("👤 PickupPerson UserDetails returned for: " + pickupPerson.getEmail());
            return pickupPerson; // PickupPerson implements UserDetails
        }
        
        // If not found in either table, throw exception
        System.err.println("❌ User not found with email: " + email);
        throw new UsernameNotFoundException("User Not Found with email: " + email);
    }
}