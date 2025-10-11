package com.example.E_Waste.Management.security;

import com.example.E_Waste.Management.service.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private UserDetailsServiceImpl userDetailsService;

    private static final Logger logger = LoggerFactory.getLogger(JwtAuthenticationFilter.class);

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, 
                                    FilterChain filterChain) throws ServletException, IOException {
        
        String path = request.getRequestURI();
        String method = request.getMethod();
        
        logger.info("🔍 JWT Filter - Processing: {} {}", method, path);
        
        // Skip JWT processing for public endpoints
        if (isPublicEndpoint(path)) {
            logger.info("✅ Public endpoint - skipping JWT: {}", path);
            filterChain.doFilter(request, response);
            return;
        }
        
        try {
            String jwt = parseJwt(request);
            logger.info("🔐 JWT Filter - Token extracted: {}", jwt != null ? "Yes (length: " + jwt.length() + ")" : "No");
            
            if (jwt != null) {
                logger.info("🔐 JWT Filter - Validating token...");
                if (jwtUtils.validateJwtToken(jwt)) {
                    logger.info("✅ JWT Filter - Token valid, extracting user...");
                    String email = jwtUtils.getUserEmailFromJwtToken(jwt);
                    logger.info("🔐 JWT Filter - Email extracted: {}", email);

                    UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                    UsernamePasswordAuthenticationToken authentication = 
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
                    authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    SecurityContextHolder.getContext().setAuthentication(authentication);
                    logger.info("✅ JWT Filter - Authentication set successfully for: {}", email);
                    
                    // Additional debugging
                    logger.info("🔐 SecurityContext after setting auth: {}", 
                        SecurityContextHolder.getContext().getAuthentication() != null ? "Present" : "Null");
                    logger.info("🔐 Authentication principal: {}", 
                        SecurityContextHolder.getContext().getAuthentication().getPrincipal().getClass().getSimpleName());
                } else {
                    logger.warn("❌ JWT Filter - Token validation failed");
                }
            } else {
                logger.info("🔐 JWT Filter - No token found in request");
            }
        } catch (Exception e) {
            logger.error("❌ JWT Filter - Cannot set user authentication: {}", e.getMessage());
        }

        filterChain.doFilter(request, response);
    }
    
    private boolean isPublicEndpoint(String path) {
        return path.startsWith("/api/auth/") ||
               path.startsWith("/api/health/") ||
               path.startsWith("/api/debug/") ||
               path.startsWith("/api/config/") ||
               path.startsWith("/api/device-types/") ||
               path.startsWith("/api/device-conditions/") ||
               path.startsWith("/api/time-slots/") ||
               path.startsWith("/api/init/") ||
               path.startsWith("/api/pickup-person/auth/") ||
               path.startsWith("/api/chatbot/") ||
               path.startsWith("/api/faq/") ||
               path.startsWith("/api/email/");
    }

    private String parseJwt(HttpServletRequest request) {
        String headerAuth = request.getHeader("Authorization");

        if (StringUtils.hasText(headerAuth) && headerAuth.startsWith("Bearer ")) {
            return headerAuth.substring(7);
        }

        return null;
    }
}
