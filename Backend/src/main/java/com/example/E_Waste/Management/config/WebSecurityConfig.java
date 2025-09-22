package com.example.E_Waste.Management.config;

import com.example.E_Waste.Management.security.AuthEntryPointJwt;
import com.example.E_Waste.Management.security.AuthTokenFilter;
import com.example.E_Waste.Management.service.UserDetailsServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class WebSecurityConfig {
    
    @Autowired
    UserDetailsServiceImpl userDetailsService;
    
    @Autowired
    private AuthEntryPointJwt unauthorizedHandler;
    
    @Bean
    public AuthTokenFilter authenticationJwtTokenFilter() {
        return new AuthTokenFilter();
    }
    
    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        
        return authProvider;
    }
    
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }
    
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(csrf -> csrf.disable())
            .exceptionHandling(exception -> exception.authenticationEntryPoint(unauthorizedHandler))
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> 
                auth.requestMatchers("/api/auth/login", "/api/auth/signin", "/api/auth/register", "/api/auth/signout").permitAll()
                    .requestMatchers("/api/auth/send-registration-otp", "/api/auth/verify-registration-otp", "/api/auth/resend-registration-otp").permitAll()
                    .requestMatchers("/api/public/**").permitAll()
                    .requestMatchers("/api/debug/**").permitAll()  // Allow debug endpoints
                    .requestMatchers("/uploads/**").permitAll()
                    .requestMatchers("/api/health/**").permitAll()
                    .requestMatchers("/api/config/**").permitAll()  // Allow config endpoints
                    .requestMatchers("/api/device-types/**").permitAll()  // Allow device types
                    .requestMatchers("/api/device-conditions/**").permitAll()  // Allow device conditions
                    .requestMatchers("/api/time-slots/**").permitAll()  // Allow time slots
                    .requestMatchers("/api/admin/init/**").permitAll()  // Allow admin initialization
                    .requestMatchers("/api/init/**").permitAll()  // Allow initialization endpoints
                    .requestMatchers("/api/email/test-admin-notification").permitAll()  // Allow email testing
                    .requestMatchers("/api/admin/**").hasRole("ADMIN")
                    .requestMatchers("/api/pickup-otp/**").hasAnyRole("PICKUP_PERSON", "ADMIN")
                    .requestMatchers("/api/pickup-persons/**").hasAnyRole("PICKUP_PERSON", "ADMIN")
                    .anyRequest().authenticated()
            );
        
        http.authenticationProvider(authenticationProvider());
        http.addFilterBefore(authenticationJwtTokenFilter(), UsernamePasswordAuthenticationFilter.class);
        
        return http.build();
    }
    
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOriginPatterns(Arrays.asList("*"));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}