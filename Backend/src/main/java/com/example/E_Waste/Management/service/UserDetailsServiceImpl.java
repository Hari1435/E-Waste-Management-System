package com.example.E_Waste.Management.service;

import com.example.E_Waste.Management.entity.User;
import com.example.E_Waste.Management.repository.UserRepository;
import com.example.E_Waste.Management.security.UserPrincipal;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {
    
    @Autowired
    UserRepository userRepository;
    
    @Override
    @Transactional
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        System.out.println("🔍 Loading user by email: " + email);
        
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> {
                System.err.println("❌ User not found with email: " + email);
                return new UsernameNotFoundException("User Not Found with email: " + email);
            });
        
        System.out.println("✅ User found: " + user.getName() + " (ID: " + user.getId() + ")");
        System.out.println("🔑 Stored password hash starts with: " + 
            (user.getPassword() != null ? user.getPassword().substring(0, Math.min(10, user.getPassword().length())) + "..." : "null"));
        
        UserDetails userDetails = UserPrincipal.create(user);
        System.out.println("👤 UserDetails created for: " + userDetails.getUsername());
        
        return userDetails;
    }
}