import React, { useState, useRef } from 'react';
import { Upload, X, Camera, Image as ImageIcon, AlertCircle } from 'lucide-react';
import cloudinaryService from '../../services/cloudinaryService';

const ImageUpload = ({
  onImageUpload,
  onImageRemove,
  currentImage = null,
  maxFiles = 1,
  maxSizeMB = 5,
  accept = "image/*",
  className = "",
  placeholder = "Click to upload image",
  showPreview = true,
  disabled = false,
  variant = "default" // "default", "profile", "gallery"
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [previews, setPreviews] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFiles = async (files) => {
    setError('');
    const fileArray = Array.from(files);

    // Validate file count
    if (fileArray.length > maxFiles) {
      setError(`Maximum ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'} allowed`);
      return;
    }

    // Validate each file
    const validFiles = [];
    for (const file of fileArray) {
      const validationErrors = cloudinaryService.validateImageFile(file, maxSizeMB);
      if (validationErrors.length > 0) {
        setError(validationErrors[0]);
        return;
      }
      validFiles.push(file);
    }

    // Create previews
    if (showPreview) {
      const newPreviews = validFiles.map(file => ({
        file,
        url: cloudinaryService.createPreviewUrl(file),
        name: file.name
      }));
      setPreviews(newPreviews);
    }

    // Call parent callback
    if (onImageUpload) {
      setUploading(true);
      try {
        await onImageUpload(maxFiles === 1 ? validFiles[0] : validFiles);
      } catch (error) {
        setError(error.message || 'Upload failed');
      } finally {
        setUploading(false);
      }
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (disabled || uploading) return;

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (disabled || uploading) return;

    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleClick = () => {
    if (disabled || uploading) return;
    fileInputRef.current?.click();
  };

  const removePreview = (index) => {
    const newPreviews = [...previews];
    const removedPreview = newPreviews.splice(index, 1)[0];
    
    // Revoke object URL to free memory
    if (removedPreview.url) {
      cloudinaryService.revokePreviewUrl(removedPreview.url);
    }
    
    setPreviews(newPreviews);
    
    if (onImageRemove) {
      onImageRemove(index);
    }
  };

  const removeCurrentImage = () => {
    if (onImageRemove) {
      onImageRemove();
    }
  };

  // Profile variant
  if (variant === "profile") {
    return (
      <div className={`relative ${className}`}>
        <div className="relative inline-block">
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-neutral-100 border-2 border-neutral-200">
            {currentImage ? (
              <img
                src={cloudinaryService.getOptimizedImageUrl(currentImage, 200, 200)}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Camera className="h-8 w-8 text-neutral-400" />
              </div>
            )}
          </div>
          
          <button
            type="button"
            onClick={handleClick}
            disabled={disabled || uploading}
            className="absolute bottom-0 right-0 p-2 bg-primary-700 text-white rounded-full shadow-lg hover:bg-primary-800 transition-colors disabled:opacity-50"
          >
            <Camera className="h-4 w-4" />
          </button>
          
          {currentImage && (
            <button
              type="button"
              onClick={removeCurrentImage}
              className="absolute top-0 right-0 p-1 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={disabled || uploading}
        />

        {error && (
          <div className="mt-2 flex items-center text-red-600 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            {error}
          </div>
        )}

        {uploading && (
          <div className="mt-2 text-sm text-primary-600">
            Uploading...
          </div>
        )}
      </div>
    );
  }

  // Gallery variant
  if (variant === "gallery") {
    return (
      <div className={`space-y-4 ${className}`}>
        {/* Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            dragActive
              ? 'border-primary-500 bg-primary-50'
              : 'border-neutral-300 hover:border-neutral-400'
          } ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={handleClick}
        >
          <Upload className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
          <div className="text-sm text-neutral-600 mb-2">
            <span className="font-medium text-primary-700">Click to upload</span> or drag and drop
          </div>
          <p className="text-xs text-neutral-500">
            PNG, JPG, GIF up to {maxSizeMB}MB each (max {maxFiles} {maxFiles === 1 ? 'image' : 'images'})
          </p>
        </div>

        {/* Preview Grid */}
        {previews.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview.url}
                  alt={preview.name}
                  className="w-full h-24 sm:h-32 object-cover rounded-lg border border-neutral-200"
                />
                <button
                  type="button"
                  onClick={() => removePreview(index)}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          multiple={maxFiles > 1}
          onChange={handleChange}
          className="hidden"
          disabled={disabled || uploading}
        />

        {error && (
          <div className="flex items-center text-red-600 text-sm">
            <AlertCircle className="h-4 w-4 mr-1" />
            {error}
          </div>
        )}

        {uploading && (
          <div className="text-sm text-primary-600 text-center">
            Uploading images...
          </div>
        )}
      </div>
    );
  }

  // Default variant
  return (
    <div className={`space-y-4 ${className}`}>
      <div
        className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : 'border-neutral-300 hover:border-neutral-400'
        } ${disabled || uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <ImageIcon className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
        <div className="text-sm text-neutral-600 mb-2">
          {placeholder}
        </div>
        <p className="text-xs text-neutral-500">
          PNG, JPG, GIF up to {maxSizeMB}MB
        </p>
      </div>

      {showPreview && currentImage && (
        <div className="relative inline-block">
          <img
            src={cloudinaryService.getOptimizedImageUrl(currentImage, 200, 150)}
            alt="Current"
            className="max-w-full h-32 object-cover rounded-lg border border-neutral-200"
          />
          <button
            type="button"
            onClick={removeCurrentImage}
            className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        multiple={maxFiles > 1}
        onChange={handleChange}
        className="hidden"
        disabled={disabled || uploading}
      />

      {error && (
        <div className="flex items-center text-red-600 text-sm">
          <AlertCircle className="h-4 w-4 mr-1" />
          {error}
        </div>
      )}

      {uploading && (
        <div className="text-sm text-primary-600">
          Uploading...
        </div>
      )}
    </div>
  );
};

export default ImageUpload;