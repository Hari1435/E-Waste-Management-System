import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

class CloudinaryService {
  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    // Add auth token to requests
    this.api.interceptors.request.use((config) => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  /**
   * Upload a single image via backend (recommended approach)
   */
  async uploadSingleImage(imageFile, imageType = 'general') {
    try {
      // Validate file
      if (!imageFile) {
        throw new Error('No image file provided');
      }

      console.log('🔍 Validating file:', imageFile.name, imageFile.type, imageFile.size);
      const validation = this.validateImageFile(imageFile);
      console.log('✅ Validation result:', validation);
      
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      const formData = new FormData();
      formData.append('image', imageFile);
      formData.append('imageType', imageType);

      console.log(`🔄 Uploading ${imageType} image via backend:`, imageFile.name);

      const response = await this.api.post('/images/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 seconds timeout
      });

      if (response.data && response.data.success) {
        console.log('✅ Image uploaded successfully via backend:', response.data.data.url);
        return {
          success: true,
          data: {
            url: response.data.data.url,
            publicId: response.data.data.publicId
          },
          message: response.data.message || 'Image uploaded successfully'
        };
      }

      return {
        success: false,
        message: response.data?.message || 'Failed to upload image'
      };
    } catch (error) {
      console.error('❌ Backend image upload error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to upload image'
      };
    }
  }

  /**
   * Upload a single image directly to Cloudinary (alternative approach)
   */
  async uploadImage(imageFile) {
    try {
      // Validate file
      if (!imageFile) {
        throw new Error('No image file provided');
      }

      const validation = this.validateImageFile(imageFile);
      if (!validation.isValid) {
        throw new Error(validation.errors.join(', '));
      }

      // Create FormData for direct Cloudinary upload
      const formData = new FormData();
      formData.append('file', imageFile);
      formData.append('upload_preset', import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'ewaste_preset');
      
      const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
      if (!cloudName) {
        throw new Error('Cloudinary configuration missing');
      }

      // Upload directly to Cloudinary
      const response = await axios.post(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 30000, // 30 seconds timeout
        }
      );

      if (response.data && response.data.secure_url) {
        console.log('✅ Image uploaded to Cloudinary:', response.data.secure_url);
        return response.data.secure_url;
      }

      throw new Error('Upload failed - no URL returned');
    } catch (error) {
      console.error('❌ Cloudinary upload error:', error);
      throw error;
    }
  }

  /**
   * Upload profile image
   */
  async uploadProfileImage(imageFile) {
    try {
      // Validate file
      if (!imageFile) {
        throw new Error('No image file provided');
      }

      // Validate file type
      if (!imageFile.type.startsWith('image/')) {
        throw new Error('File must be an image');
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (imageFile.size > maxSize) {
        throw new Error('Image size must be less than 5MB');
      }

      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await this.api.post('/user/profile/image', formData);
      
      if (response.data && response.data.success) {
        return {
          success: true,
          data: response.data.data,
          message: response.data.message || 'Profile image uploaded successfully'
        };
      }

      return {
        success: false,
        message: 'Failed to upload profile image'
      };
    } catch (error) {
      console.error('Profile image upload error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to upload profile image'
      };
    }
  }

  /**
   * Delete profile image
   */
  async deleteProfileImage() {
    try {
      const response = await this.api.delete('/user/profile/image');
      
      if (response.data && response.data.success) {
        return {
          success: true,
          message: response.data.message || 'Profile image deleted successfully'
        };
      }

      return {
        success: false,
        message: 'Failed to delete profile image'
      };
    } catch (error) {
      console.error('Profile image delete error:', error);
      return {
        success: false,
        message: error.response?.data?.message || error.message || 'Failed to delete profile image'
      };
    }
  }

  /**
   * Upload e-waste request images
   */
  async uploadEWasteImages(requestId, imageFiles) {
    try {
      console.log('🔄 Starting image upload for request:', requestId);
      console.log('📸 Number of images to upload:', imageFiles.length);
      
      // Validate inputs
      if (!requestId) {
        throw new Error('Request ID is required');
      }

      if (!imageFiles || imageFiles.length === 0) {
        console.log('⚠️ No image files provided, skipping upload');
        return {
          success: true,
          message: 'No images to upload'
        };
      }

      // Validate file count (max 5 images)
      if (imageFiles.length > 5) {
        throw new Error('Maximum 5 images allowed');
      }

      const formData = new FormData();
      
      // Validate and append each file
      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        
        console.log(`📁 Processing file ${i + 1}:`, file.name);
        
        // Validate file type
        if (!file.type.startsWith('image/')) {
          throw new Error(`File ${file.name} must be an image`);
        }

        // Validate file size (10MB max for e-waste images)
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (file.size > maxSize) {
          throw new Error(`Image ${file.name} size must be less than 10MB`);
        }

        formData.append('images', file);
      }
      
      console.log('🚀 Sending upload request to:', `/ewaste-requests/${requestId}/images`);

      const response = await this.api.post(`/ewaste-requests/${requestId}/images`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 seconds timeout for large uploads
      });
      
      console.log('✅ Upload response received:', response.data);
      
      if (response.data && response.data.success) {
        console.log('🎉 Images uploaded successfully!');
        return {
          success: true,
          data: response.data.data,
          message: response.data.message || 'Images uploaded successfully'
        };
      }

      console.error('❌ Upload failed - invalid response:', response.data);
      return {
        success: false,
        message: response.data?.message || 'Failed to upload images'
      };
    } catch (error) {
      console.error('💥 E-waste images upload error:', error);
      
      // Handle specific error types
      if (error.response) {
        console.error('📡 Server response error:', error.response.status, error.response.data);
        return {
          success: false,
          message: error.response.data?.message || `Server error: ${error.response.status}`
        };
      } else if (error.request) {
        console.error('🌐 Network error - no response received');
        return {
          success: false,
          message: 'Network error: Could not reach server'
        };
      } else {
        console.error('🔧 Request setup error:', error.message);
        return {
          success: false,
          message: error.message || 'Failed to upload images'
        };
      }
    }
  }

  /**
   * Get optimized image URL with transformations
   */
  getOptimizedImageUrl(originalUrl, width = 400, height = 400, crop = 'fill') {
    if (!originalUrl || !originalUrl.includes('cloudinary.com')) {
      return originalUrl;
    }

    try {
      // Insert transformation parameters into the URL
      const transformation = `w_${width},h_${height},c_${crop},q_auto:good`;
      return originalUrl.replace('/upload/', `/upload/${transformation}/`);
    } catch (error) {
      console.error('Error generating optimized URL:', error);
      return originalUrl;
    }
  }

  /**
   * Get thumbnail URL for images
   */
  getThumbnailUrl(originalUrl, size = 150) {
    return this.getOptimizedImageUrl(originalUrl, size, size, 'fill');
  }

  /**
   * Validate image file before upload
   */
  validateImageFile(file, maxSizeMB = 5) {
    const errors = [];

    if (!file) {
      errors.push('No file provided');
      return {
        isValid: false,
        errors: errors
      };
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      errors.push('File must be an image');
    }

    // Check file size
    const maxSize = maxSizeMB * 1024 * 1024;
    if (file.size > maxSize) {
      errors.push(`File size must be less than ${maxSizeMB}MB`);
    }

    // File name validation is optional for browser File objects

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Create image preview URL for display before upload
   */
  createPreviewUrl(file) {
    if (!file) return null;
    
    try {
      return URL.createObjectURL(file);
    } catch (error) {
      console.error('Error creating preview URL:', error);
      return null;
    }
  }

  /**
   * Revoke preview URL to free memory
   */
  revokePreviewUrl(url) {
    if (url && url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url);
      } catch (error) {
        console.error('Error revoking preview URL:', error);
      }
    }
  }
}

export default new CloudinaryService();