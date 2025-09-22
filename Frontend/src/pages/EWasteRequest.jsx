import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eWasteRequestService from '../services/ewasteService';
import cloudinaryService from '../services/cloudinaryService';
import { 
  Package, 
  Upload, 
  Calendar, 
  MapPin, 
  Smartphone, 
  Laptop, 
  Monitor, 
  Printer, 
  Camera, 
  Gamepad2,
  Tablet,
  HardDrive,
  X,
  Plus,
  CheckCircle,
  AlertCircle,
  Router,
  Battery,
  Cable
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ImageUpload from '../components/common/ImageUpload';
import ImageUploadGrid from '../components/ImageUploadGrid';
import LocationAutocomplete from '../components/LocationAutocomplete';
import toast from 'react-hot-toast';

const EWasteRequest = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedImages, setSelectedImages] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [deviceTypes, setDeviceTypes] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [timeSlots, setTimeSlots] = useState([]);
  const [pickupAddress, setPickupAddress] = useState(user?.pickupAddress || '');

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    getValues
  } = useForm({
    defaultValues: {
      pickupAddress: user?.pickupAddress || '',
      preferredDate: '',
      timeSlot: '',
      deviceType: '',
      brand: '',
      condition: '',
      quantity: 1,
      description: '',
      hasData: false,
      dataWipeRequired: false
    }
  });

  // Icon mapping for device types
  const getDeviceIcon = (deviceType) => {
    const iconMap = {
      'LAPTOP': Laptop,
      'DESKTOP': Monitor,
      'MOBILE': Smartphone,
      'TABLET': Tablet,
      'TV': Monitor,
      'PRINTER': Printer,
      'SCANNER': Printer,
      'MONITOR': Monitor,
      'KEYBOARD': HardDrive,
      'MOUSE': HardDrive,
      'ROUTER': Router,
      'CAMERA': Camera,
      'GAMING_CONSOLE': Gamepad2,
      'AUDIO_DEVICE': HardDrive,
      'BATTERY': Battery,
      'CHARGER': Cable,
      'CABLE': Cable,
      'OTHER': Package
    };
    return iconMap[deviceType] || Package;
  };

  useEffect(() => {
    fetchFormData();
  }, []);

  const fetchFormData = async () => {
    try {
      setInitialLoading(true);
      
      const [deviceTypesResult, conditionsResult, timeSlotsResult] = await Promise.all([
        eWasteRequestService.getDeviceTypes(),
        eWasteRequestService.getDeviceConditions(),
        eWasteRequestService.getTimeSlots()
      ]);

      if (deviceTypesResult.success) {
        const typesWithIcons = deviceTypesResult.data.map(type => ({
          ...type,
          icon: getDeviceIcon(type.value)
        }));
        setDeviceTypes(typesWithIcons);
      }

      if (conditionsResult.success) {
        // Filter out 'Working' and 'Unknown' conditions
        const filteredConditions = conditionsResult.data.filter(condition => 
          condition.value !== 'WORKING' && 
          condition.value !== 'UNKNOWN' &&
          condition.label !== 'Working' &&
          condition.label !== 'Unknown'
        );
        setConditions(filteredConditions);
      }

      if (timeSlotsResult.success) {
        setTimeSlots(timeSlotsResult.data);
      }
    } catch (error) {
      toast.error('Failed to load form data');
    } finally {
      setInitialLoading(false);
    }
  };

  const handleImagesChange = (images) => {
    console.log('📸 Images updated:', images);
    setSelectedImages(images);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Include the selected address in the form data
      const formDataWithAddress = {
        ...data,
        pickupAddress: pickupAddress
      };
      
      // Validate request data first
      const validationResult = await eWasteRequestService.validateRequest(formDataWithAddress);
      if (!validationResult.success) {
        toast.error(validationResult.message);
        if (validationResult.errors) {
          Object.values(validationResult.errors).forEach(error => {
            toast.error(error);
          });
        }
        return;
      }

      // Create the request
      const result = await eWasteRequestService.createRequest(formDataWithAddress);
      
      if (result.success) {
        // Handle images if any
        const imageEntries = Object.entries(selectedImages);
        if (imageEntries.length > 0) {
          console.log('🖼️ Processing images for request:', result.data.id);
          
          // Separate uploaded images from local previews
          const uploadedImages = [];
          const localImages = [];
          
          imageEntries.forEach(([type, imageInfo]) => {
            if (imageInfo.isLocal) {
              localImages.push({ type, imageInfo });
            } else {
              uploadedImages.push({
                type: type,
                url: imageInfo.url,
                label: imageInfo.label
              });
            }
          });
          
          try {
            // Upload local images first if any
            if (localImages.length > 0) {
              console.log('📤 Uploading local images:', localImages.length);
              for (const { type, imageInfo } of localImages) {
                try {
                  const uploadResult = await cloudinaryService.uploadSingleImage(imageInfo.file, type);
                  if (uploadResult.success) {
                    uploadedImages.push({
                      type: type,
                      url: uploadResult.data.url,
                      label: imageInfo.label
                    });
                  }
                } catch (uploadError) {
                  console.error(`Failed to upload ${type} image:`, uploadError);
                  // Continue with other images
                }
              }
            }
            
            // Save all image metadata to backend
            if (uploadedImages.length > 0) {
              console.log('📋 Final uploaded images to save:', uploadedImages);
              
              // Validate image data before sending
              const validImages = uploadedImages.filter(img => 
                img.type && img.url && img.type.trim() !== '' && img.url.trim() !== ''
              );
              
              if (validImages.length !== uploadedImages.length) {
                console.warn('⚠️ Some images were filtered out due to missing data:', 
                  uploadedImages.length - validImages.length);
              }
              
              if (validImages.length > 0) {
                const imageUploadResult = await eWasteRequestService.saveRequestImages(
                  result.data.id, 
                  validImages
                );
                
                if (!imageUploadResult.success) {
                  console.error('❌ Failed to save images:', imageUploadResult);
                  toast.error('Request created but failed to save image information: ' + 
                    (imageUploadResult.message || 'Unknown error'));
                }
              } else {
                console.warn('⚠️ No valid images to save');
              }
            }
          } catch (imageError) {
            console.error('Error processing images:', imageError);
            toast.error('Request created but failed to save image information');
          }
        }
        
        toast.success('E-waste request submitted successfully!');
        navigate('/dashboard');
      } else {
        toast.error(result.message || 'Failed to submit request');
        if (result.errors) {
          Object.values(result.errors).forEach(error => {
            toast.error(error);
          });
        }
      }
    } catch (error) {
      toast.error('Failed to submit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const selectedDeviceType = watch('deviceType');
  const selectedCondition = watch('condition');

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-4 sm:py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="p-4 bg-primary-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <Package className="h-8 w-8 text-primary-700" />
          </div>
          <h1 className="text-3xl font-bold text-primary-900 mb-2">
            E-Waste Pickup Request
          </h1>
          <p className="text-neutral-600">
            Schedule a pickup for your electronic waste disposal
          </p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-2 sm:space-x-4 md:space-x-8">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                  currentStep >= step 
                    ? 'bg-primary-700 text-white' 
                    : 'bg-neutral-200 text-neutral-500'
                }`}>
                  {currentStep > step ? <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" /> : step}
                </div>
                <div className={`ml-1 sm:ml-2 text-xs sm:text-sm font-medium ${
                  currentStep >= step ? 'text-primary-700' : 'text-neutral-500'
                } hidden sm:block`}>
                  {step === 1 && 'Device Info'}
                  {step === 2 && 'Details'}
                  {step === 3 && 'Pickup'}
                </div>
                {step < 3 && (
                  <div className={`w-8 sm:w-12 md:w-16 h-0.5 ml-2 sm:ml-4 ${
                    currentStep > step ? 'bg-primary-700' : 'bg-neutral-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          {/* Mobile step labels */}
          <div className="sm:hidden text-center mt-4">
            <span className="text-sm font-medium text-primary-700">
              {currentStep === 1 && 'Device Information'}
              {currentStep === 2 && 'Additional Details'}
              {currentStep === 3 && 'Pickup Details'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 sm:p-6 lg:p-8">
            
            {/* Step 1: Device Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-primary-900 mb-6">
                  Device Information
                </h2>

                {/* Device Type Selection */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-4">
                    Device Type *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 sm:gap-3">
                    {deviceTypes.map((device) => {
                      const IconComponent = device.icon;
                      return (
                        <label
                          key={device.value}
                          className={`relative flex flex-col items-center p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                            selectedDeviceType === device.value
                              ? 'border-primary-700 bg-primary-50'
                              : 'border-neutral-200 hover:border-neutral-300'
                          }`}
                        >
                          <input
                            {...register('deviceType', { required: 'Device type is required' })}
                            type="radio"
                            value={device.value}
                            className="sr-only"
                          />
                          <IconComponent className={`h-6 w-6 sm:h-8 sm:w-8 mb-2 ${
                            selectedDeviceType === device.value ? 'text-primary-700' : 'text-neutral-400'
                          }`} />
                          <span className={`text-xs sm:text-sm font-medium text-center leading-tight ${
                            selectedDeviceType === device.value ? 'text-primary-700' : 'text-neutral-600'
                          }`}>
                            {device.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.deviceType && (
                    <p className="mt-2 text-sm text-red-600">{errors.deviceType.message}</p>
                  )}
                </div>

                {/* Brand */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Brand *
                  </label>
                  <input
                    {...register('brand', { required: 'Brand is required' })}
                    type="text"
                    className="input-field"
                    placeholder="e.g., Apple, Samsung, Dell"
                  />
                  {errors.brand && (
                    <p className="mt-1 text-sm text-red-600">{errors.brand.message}</p>
                  )}
                </div>

                {/* Condition */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-4">
                    Device Condition *
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    {conditions.map((condition) => (
                      <label
                        key={condition.value}
                        className={`relative flex items-start p-3 sm:p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedCondition === condition.value
                            ? 'border-primary-700 bg-primary-50'
                            : 'border-neutral-200 hover:border-neutral-300'
                        }`}
                      >
                        <input
                          {...register('condition', { required: 'Condition is required' })}
                          type="radio"
                          value={condition.value}
                          className="sr-only"
                        />
                        <div className="flex-1">
                          <div className={`font-medium text-sm sm:text-base ${
                            selectedCondition === condition.value ? 'text-primary-700' : 'text-neutral-900'
                          }`}>
                            {condition.label}
                          </div>
                        </div>
                      </label>
                    ))}
                  </div>
                  {errors.condition && (
                    <p className="mt-2 text-sm text-red-600">{errors.condition.message}</p>
                  )}
                </div>

                {/* Quantity */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Quantity
                  </label>
                  <input
                    {...register('quantity', { 
                      required: 'Quantity is required',
                      min: { value: 1, message: 'Minimum quantity is 1' },
                      max: { value: 50, message: 'Maximum quantity is 50' }
                    })}
                    type="number"
                    min="1"
                    max="50"
                    className="input-field w-full sm:w-32"
                    placeholder="1"
                  />
                  {errors.quantity && (
                    <p className="mt-1 text-sm text-red-600">{errors.quantity.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Additional Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-primary-900 mb-6">
                  Additional Details
                </h2>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Description
                  </label>
                  <textarea
                    {...register('description')}
                    rows={4}
                    className="input-field resize-none"
                    placeholder="Any additional details about the device(s)..."
                  />
                </div>

                {/* Image Upload Grid */}
                <div>
                  <ImageUploadGrid
                    onImagesChange={handleImagesChange}
                    initialImages={selectedImages}
                  />
                </div>

              </div>
            )}

            {/* Step 3: Pickup Details */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-xl font-semibold text-primary-900 mb-6">
                  Pickup Details
                </h2>

                {/* Pickup Address */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Pickup Address *
                  </label>
                  <LocationAutocomplete
                    value={pickupAddress}
                    onChange={(value) => {
                      setPickupAddress(value);
                      setValue('pickupAddress', value, { shouldValidate: true });
                    }}
                    placeholder="Start typing your pickup address..."
                    error={errors.pickupAddress?.message}
                    required={true}
                  />
                  <input
                    type="hidden"
                    {...register('pickupAddress', {
                      required: 'Pickup address is required',
                      validate: (value) => pickupAddress.trim() !== '' || 'Please select a valid address'
                    })}
                  />
                </div>

                {/* Preferred Date */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-2">
                    Preferred Pickup Date *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Calendar className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register('preferredDate', { required: 'Preferred date is required' })}
                      type="date"
                      min={new Date().toISOString().split('T')[0]}
                      className="input-field pl-10"
                    />
                  </div>
                  {errors.preferredDate && (
                    <p className="mt-1 text-sm text-red-600">{errors.preferredDate.message}</p>
                  )}
                </div>

                {/* Time Slot */}
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-4">
                    Preferred Time Slot *
                  </label>
                  <div className="space-y-3">
                    {timeSlots.map((slot) => (
                      <label
                        key={slot.value}
                        className="flex items-center p-4 border border-neutral-200 rounded-lg cursor-pointer hover:bg-neutral-50 transition-colors"
                      >
                        <input
                          {...register('timeSlot', { required: 'Time slot is required' })}
                          type="radio"
                          value={slot.value}
                          className="h-4 w-4 text-primary-700 border-neutral-300 focus:ring-primary-500"
                        />
                        <span className="ml-3 text-sm font-medium text-neutral-700">
                          {slot.label}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.timeSlot && (
                    <p className="mt-2 text-sm text-red-600">{errors.timeSlot.message}</p>
                  )}
                </div>

                {/* Important Notice */}
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <div className="flex items-start">
                    <AlertCircle className="h-5 w-5 text-primary-700 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-medium text-primary-900 mb-1">
                        Important Information
                      </h4>
                      <ul className="text-sm text-primary-700 space-y-1">
                        <li>• Please ensure someone is available during the selected time slot</li>
                        <li>• Our team will contact you 30 minutes before arrival</li>
                        <li>• Pickup is free for all registered users</li>
                        <li>• You'll receive a pickup confirmation and tracking details</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex flex-col sm:flex-row justify-between gap-4 pt-6 sm:pt-8 border-t border-neutral-200">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 1
                    ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                    : 'bg-neutral-200 text-neutral-700 hover:bg-neutral-300'
                }`}
              >
                Previous
              </button>

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-primary-700 text-white rounded-lg font-medium hover:bg-primary-800 transition-colors"
                >
                  Next
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-6 sm:px-8 py-2 sm:py-3 bg-primary-700 text-white rounded-lg font-medium hover:bg-primary-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <LoadingSpinner size="small" />
                      <span className="ml-2">Submitting...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      <span className="hidden sm:inline">Submit Request</span>
                      <span className="sm:hidden">Submit</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EWasteRequest;