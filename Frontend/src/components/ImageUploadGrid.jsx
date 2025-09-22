import React, { useState } from 'react';
import { Camera, Upload, X, Eye } from 'lucide-react';
import cloudinaryService from '../services/cloudinaryService';
import toast from 'react-hot-toast';
import ImageModal from './ImageModal';

const ImageUploadGrid = ({ onImagesChange, initialImages = {} }) => {
  const [images, setImages] = useState(initialImages);
  const [uploading, setUploading] = useState({});
  const [previewImage, setPreviewImage] = useState(null);
  const [modalImage, setModalImage] = useState(null);

  const imageTypes = [
    { key: 'front', label: 'Front View', description: 'Clear front view of the device' },
    { key: 'back', label: 'Back View', description: 'Back view showing ports/labels' },
    { key: 'left_side', label: 'Left Side', description: 'Left side view of the device' },
    { key: 'right_side', label: 'Right Side', description: 'Right side view of the device' },
    { key: 'overall', label: 'Overall View', description: 'Complete view with accessories' }
  ];

  const handleImageUpload = async (file, imageType) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file');
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }

    setUploading(prev => ({ ...prev, [imageType]: true }));

    try {
      console.log(`🖼️ Uploading ${imageType} image:`, file.name);
      console.log('📁 File details:', {
        name: file.name,
        type: file.type,
        size: file.size
      });
      
      // Upload to backend Cloudinary service
      const uploadResult = await cloudinaryService.uploadSingleImage(file, imageType);
      
      if (uploadResult.success) {
        console.log(`✅ ${imageType} image uploaded successfully:`, uploadResult.data.url);
        
        const newImages = {
          ...images,
          [imageType]: {
            url: uploadResult.data.url,
            file: file,
            type: imageType,
            label: imageTypes.find(t => t.key === imageType)?.label || imageType
          }
        };

        setImages(newImages);
        onImagesChange(newImages);
        toast.success(`${imageTypes.find(t => t.key === imageType)?.label} uploaded successfully!`);
      } else {
        throw new Error(uploadResult.message || 'Upload failed');
      }
    } catch (error) {
      console.error(`❌ Error uploading ${imageType} image:`, error);
      
      // Fallback to local preview on error
      try {
        const localUrl = URL.createObjectURL(file);
        const newImages = {
          ...images,
          [imageType]: {
            url: localUrl,
            file: file,
            type: imageType,
            label: imageTypes.find(t => t.key === imageType)?.label || imageType,
            isLocal: true // Flag to indicate this is a local preview
          }
        };
        
        setImages(newImages);
        onImagesChange(newImages);
        toast.warning(`Using local preview for ${imageTypes.find(t => t.key === imageType)?.label} (will upload on form submission)`);
      } catch (fallbackError) {
        toast.error(`Failed to upload ${imageTypes.find(t => t.key === imageType)?.label}`);
      }
    } finally {
      setUploading(prev => ({ ...prev, [imageType]: false }));
    }
  };

  const handleFileSelect = (event, imageType) => {
    const file = event.target.files[0];
    if (file) {
      handleImageUpload(file, imageType);
    }
  };

  const removeImage = (imageType) => {
    const newImages = { ...images };
    delete newImages[imageType];
    setImages(newImages);
    onImagesChange(newImages);
    toast.success(`${imageTypes.find(t => t.key === imageType)?.label} removed`);
  };

  const openPreview = (image) => {
    setPreviewImage(image);
  };

  const closePreview = () => {
    setPreviewImage(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Camera className="h-5 w-5 text-primary-600" />
        <h3 className="text-lg font-semibold text-neutral-900">Device Images</h3>
        <span className="text-sm text-neutral-500">
          ({Object.keys(images).length}/5 uploaded)
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {imageTypes.map((imageType) => {
          const hasImage = images[imageType.key];
          const isUploading = uploading[imageType.key];

          return (
            <div
              key={imageType.key}
              className="border-2 border-dashed border-neutral-300 rounded-lg p-4 hover:border-primary-400 transition-colors"
            >
              <div className="text-center">
                <div className="mb-3">
                  <h4 className="font-medium text-neutral-900">{imageType.label}</h4>
                  <p className="text-xs text-neutral-500 mt-1">{imageType.description}</p>
                </div>

                {hasImage ? (
                  <div className="relative">
                    <img
                      src={hasImage.url}
                      alt={imageType.label}
                      className="w-full h-32 object-cover rounded-lg mb-3"
                    />
                    <div className="flex gap-2 justify-center">
                      <button
                        onClick={() => setModalImage({
                          url: hasImage.url,
                          label: hasImage.label,
                          type: hasImage.type
                        })}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </button>
                      <button
                        onClick={() => removeImage(imageType.key)}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                      >
                        <X className="h-3 w-3" />
                        Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="h-32 bg-neutral-100 rounded-lg flex items-center justify-center">
                      {isUploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-600"></div>
                          <span className="text-xs text-neutral-600">Uploading...</span>
                        </div>
                      ) : (
                        <Camera className="h-8 w-8 text-neutral-400" />
                      )}
                    </div>

                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileSelect(e, imageType.key)}
                        className="hidden"
                        disabled={isUploading}
                      />
                      <div className="inline-flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50">
                        <Upload className="h-4 w-4" />
                        Upload
                      </div>
                    </label>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
        <h4 className="font-medium text-blue-900 mb-2">Image Upload Guidelines:</h4>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Upload clear, well-lit photos of your device</li>
          <li>• Maximum file size: 5MB per image</li>
          <li>• Supported formats: JPG, PNG, WEBP</li>
          <li>• Include all visible damage or wear</li>
          <li>• Show serial numbers/model labels when possible</li>
        </ul>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="relative max-w-4xl max-h-full">
            <button
              onClick={closePreview}
              className="absolute top-4 right-4 bg-white rounded-full p-2 hover:bg-neutral-100 transition-colors z-10"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={previewImage.url}
              alt={previewImage.label}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white px-3 py-2 rounded-lg">
              <p className="font-medium">{previewImage.label}</p>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      <ImageModal
        isOpen={!!modalImage}
        onClose={() => setModalImage(null)}
        imageUrl={modalImage?.url}
        imageLabel={modalImage?.label}
        imageType={modalImage?.type}
      />
    </div>
  );
};

export default ImageUploadGrid;
