package com.example.E_Waste.Management.service;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;


@Service
public class CloudinaryService {

    @Autowired
    private Cloudinary cloudinary;

    /**
     * Upload profile image to Cloudinary
     */
    public String uploadProfileImage(MultipartFile file, String userId) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be null or empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }

        // Validate file size (max 5MB)
        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must be less than 5MB");
        }

        try {
            Map<String, Object> uploadParams = ObjectUtils.asMap(
                    "folder", "ewaste/profiles",
                    "public_id", "profile_" + userId + "_" + UUID.randomUUID().toString(),
                    "width", 400,
                    "height", 400,
                    "crop", "fill",
                    "gravity", "face",
                    "quality", "auto:good",
                    "format", "jpg"
            );

            Map<String, Object> uploadResult = cloudinary.uploader().upload(file.getBytes(), uploadParams);
            return (String) uploadResult.get("secure_url");
        } catch (IOException e) {
            throw new IOException("Failed to upload profile image: " + e.getMessage(), e);
        }
    }

    /**
     * Upload e-waste request image to Cloudinary
     */
    public String uploadEWasteImage(MultipartFile file, String requestId) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be null or empty");
        }

        // Validate file type
        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new IllegalArgumentException("File must be an image");
        }

        // Validate file size (max 10MB for e-waste images)
        if (file.getSize() > 10 * 1024 * 1024) {
            throw new IllegalArgumentException("File size must be less than 10MB");
        }

        try {
            Map<String, Object> uploadParams = ObjectUtils.asMap(
                    "folder", "ewaste/requests",
                    "public_id", "request_" + requestId + "_" + UUID.randomUUID().toString(),
                    "width", 800,
                    "height", 600,
                    "crop", "limit",
                    "quality", "auto:good",
                    "format", "jpg"
            );

            Map<String, Object> uploadResult = cloudinary.uploader().upload(file.getBytes(), uploadParams);
            return (String) uploadResult.get("secure_url");
        } catch (IOException e) {
            throw new IOException("Failed to upload e-waste image: " + e.getMessage(), e);
        }
    }

    /**
     * Delete image from Cloudinary
     */
    public boolean deleteImage(String imageUrl) {
        try {
            // Extract public_id from URL
            String publicId = extractPublicIdFromUrl(imageUrl);
            if (publicId != null) {
                Map<String, Object> result = cloudinary.uploader().destroy(publicId, ObjectUtils.emptyMap());
                return "ok".equals(result.get("result"));
            }
            return false;
        } catch (Exception e) {
            // Log error but don't throw exception to avoid breaking the main flow
            System.err.println("Failed to delete image from Cloudinary: " + e.getMessage());
            return false;
        }
    }

    /**
     * Extract public_id from Cloudinary URL
     */
    private String extractPublicIdFromUrl(String imageUrl) {
        try {
            if (imageUrl == null || !imageUrl.contains("cloudinary.com")) {
                return null;
            }

            // Extract the part after the last '/' and before any '.'
            String[] parts = imageUrl.split("/");
            if (parts.length > 0) {
                String lastPart = parts[parts.length - 1];
                // Remove file extension
                int dotIndex = lastPart.lastIndexOf('.');
                if (dotIndex > 0) {
                    lastPart = lastPart.substring(0, dotIndex);
                }
                
                // Reconstruct the public_id with folder structure
                for (int i = parts.length - 2; i >= 0; i--) {
                    if (parts[i].equals("upload")) {
                        // Found the upload part, now reconstruct from the next part
                        StringBuilder publicId = new StringBuilder();
                        for (int j = i + 2; j < parts.length - 1; j++) {
                            if (publicId.length() > 0) {
                                publicId.append("/");
                            }
                            publicId.append(parts[j]);
                        }
                        if (publicId.length() > 0) {
                            publicId.append("/");
                        }
                        publicId.append(lastPart);
                        return publicId.toString();
                    }
                }
            }
            return null;
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Generate optimized image URL with transformations
     */
    public String getOptimizedImageUrl(String originalUrl, int width, int height) {
        if (originalUrl == null || !originalUrl.contains("cloudinary.com")) {
            return originalUrl;
        }

        try {
            // Insert transformation parameters into the URL
            String transformation = "w_" + width + ",h_" + height + ",c_fill,q_auto:good";
            return originalUrl.replace("/upload/", "/upload/" + transformation + "/");
        } catch (Exception e) {
            return originalUrl;
        }
    }
}