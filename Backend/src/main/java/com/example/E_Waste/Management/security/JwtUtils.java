package com.example.E_Waste.Management.security;

import com.example.E_Waste.Management.entity.PickupPerson;
import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.util.Date;

@Component
public class JwtUtils {
    
    private static final Logger logger = LoggerFactory.getLogger(JwtUtils.class);
    
    @Value("${jwt.secret}")
    private String jwtSecret;
    
    @Value("${jwt.expiration}")
    private int jwtExpirationMs;
    
    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(jwtSecret.getBytes());
    }
    
    public String generateJwtToken(Authentication authentication) {
        Object principal = authentication.getPrincipal();
        String email;
        
        if (principal instanceof UserPrincipal) {
            UserPrincipal userPrincipal = (UserPrincipal) principal;
            email = userPrincipal.getEmail();
        } else if (principal instanceof PickupPerson) {
            PickupPerson pickupPerson = (PickupPerson) principal;
            email = pickupPerson.getEmail();
        } else {
            throw new IllegalArgumentException("Unsupported principal type: " + principal.getClass());
        }
        
        return Jwts.builder()
                .setSubject(email)
                .setIssuedAt(new Date())
                .setExpiration(new Date((new Date()).getTime() + jwtExpirationMs))
                .signWith(getSigningKey())
                .compact();
    }
    
    public String getUserEmailFromJwtToken(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(token)
                .getBody()
                .getSubject();
    }
    
    public boolean validateJwtToken(String authToken) {
        try {
            System.out.println("🔐 Validating JWT token: " + authToken.substring(0, Math.min(50, authToken.length())) + "...");
            System.out.println("🔐 JWT Secret length: " + jwtSecret.length());
            
            Jwts.parserBuilder()
                .setSigningKey(getSigningKey())
                .build()
                .parseClaimsJws(authToken);
            
            System.out.println("✅ JWT token validation successful");
            return true;
        } catch (MalformedJwtException e) {
            logger.error("Invalid JWT token: {}", e.getMessage());
            System.out.println("❌ JWT validation failed - Malformed: " + e.getMessage());
        } catch (ExpiredJwtException e) {
            logger.error("JWT token is expired: {}", e.getMessage());
            System.out.println("❌ JWT validation failed - Expired: " + e.getMessage());
        } catch (UnsupportedJwtException e) {
            logger.error("JWT token is unsupported: {}", e.getMessage());
            System.out.println("❌ JWT validation failed - Unsupported: " + e.getMessage());
        } catch (IllegalArgumentException e) {
            logger.error("JWT claims string is empty: {}", e.getMessage());
            System.out.println("❌ JWT validation failed - Empty claims: " + e.getMessage());
        } catch (Exception e) {
            logger.error("JWT validation error: {}", e.getMessage());
            System.out.println("❌ JWT validation failed - General error: " + e.getMessage());
        }
        
        return false;
    }
}