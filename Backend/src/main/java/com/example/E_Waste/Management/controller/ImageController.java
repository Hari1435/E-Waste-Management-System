package com.example.E_Waste.Management.controller;

import com.example.E_Waste.Management.service.CloudinaryService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class ImageController {
    
    private final CloudinaryService cloudinaryService;
    
    @Value("${app.upload.dir:uploads}")
    private String uploadDir;
    
    @GetMapping("/{filename:.+}")
    public ResponseEntity<Resource> getImage(@PathVariable String filename) {
        try {
            Path imagePath = Paths.get(uploadDir).resolve(filename);
            Resource resource = new UrlResource(imagePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                // Determine content type
                String contentType = Files.probeContentType(imagePath);
                if (contentType == null) {
                    contentType = "application/octet-stream";
                }
                
                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + filename + "\"")
                        .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.badRequest().build();
        } catch (IOException e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadImage(
            @RequestParam("image") MultipartFile image,
            @RequestParam(value = "imageType", defaultValue = "general") String imageType,
            Authentication authentication) {
        try {
            System.out.println("🖼️ Uploading image: " + image.getOriginalFilename() + " (Type: " + imageType + ")");
            
            // Validate file
            if (image.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "No image file provided");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Validate file type
            if (!image.getContentType().startsWith("image/")) {
                Map<String, Object> response = new HashMap<>();
                response.put("success", false);
                response.put("message", "File must be an image");
                return ResponseEntity.badRequest().body(response);
            }
            
            // Upload to Cloudinary
            String imageUrl = cloudinaryService.uploadEWasteImage(image, imageType);
            
            Map<String, Object> imageData = new HashMap<>();
            imageData.put("url", imageUrl);
            imageData.put("type", imageType);
            imageData.put("filename", image.getOriginalFilename());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", imageData);
            response.put("message", "Image uploaded successfully");
            
            System.out.println("✅ Image uploaded successfully: " + imageUrl);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            System.err.println("❌ Error uploading image: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", false);
            response.put("message", "Failed to upload image: " + e.getMessage());
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}