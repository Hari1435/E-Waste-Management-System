import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import cloudinaryService from '../services/cloudinaryService';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Save,
  Camera,
  Shield,
  Edit
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ImageUpload from '../components/common/ImageUpload';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [imageUploading, setImageUploading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      pickupAddress: ''
    }
  });

  // Initialize profile data from context, only fetch from API when needed
  useEffect(() => {
    const initializeProfileData = () => {
      setLoading(true);
      
      if (user) {
        // Use existing user data from context first
        setProfileData(user);
        reset({
          name: user.name || '',
          email: user.email || '',
          phone: user.phone || '',
          pickupAddress: user.pickupAddress || ''
        });
        setLoading(false);
      } else {
        setLoading(false);
      }
    };

    initializeProfileData();
  }, [user, reset]);

  // Separate function to refresh profile data when needed
  const refreshProfileData = async () => {
    try {
      const result = await userService.getProfile();
      if (result.success) {
        setProfileData(result.data);
        reset({
          name: result.data.name || '',
          email: result.data.email || '',
          phone: result.data.phone || '',
          pickupAddress: result.data.pickupAddress || ''
        });
        updateUser(result.data);
        return result.data;
      }
    } catch (error) {
      console.error('Error refreshing profile:', error);
      toast.error('Failed to refresh profile data');
    }
    return null;
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const result = await userService.updateProfile(data);
      if (result.success) {
        // Update user context with new data
        updateUser({ ...user, ...data });
        // Update local profile data
        setProfileData({ ...profileData, ...data });
        setIsEditing(false); // Exit edit mode after successful update
        toast.success('Profile updated successfully!');
      } else {
        toast.error(result.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = async () => {
    // Refresh profile data before editing to ensure we have the latest data
    const latestData = await refreshProfileData();
    if (latestData) {
      setIsEditing(true);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    // Reset form to original values
    reset({
      name: profileData?.name || '',
      email: profileData?.email || '',
      phone: profileData?.phone || '',
      pickupAddress: profileData?.pickupAddress || ''
    });
  };

  const handleImageUpload = async (imageFile) => {
    setImageUploading(true);
    try {
      const result = await cloudinaryService.uploadProfileImage(imageFile);
      if (result.success) {
        // Update user context with new image URL
        const newImageUrl = result.data.imageUrl;
        const updatedUserData = { ...user, profilePicture: newImageUrl };
        updateUser(updatedUserData);
        setProfileData({ ...profileData, profilePicture: newImageUrl });
        toast.success('Profile image updated successfully!');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Profile image upload error:', error);
      toast.error('Failed to upload profile image');
    } finally {
      setImageUploading(false);
    }
  };

  const handleImageRemove = async () => {
    setImageUploading(true);
    try {
      const result = await cloudinaryService.deleteProfileImage();
      if (result.success) {
        // Update user context to remove image URL
        const updatedUserData = { ...user, profilePicture: null };
        updateUser(updatedUserData);
        setProfileData({ ...profileData, profilePicture: null });
        toast.success('Profile image removed successfully!');
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error('Profile image remove error:', error);
      toast.error('Failed to remove profile image');
    } finally {
      setImageUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-primary-900">Profile Settings</h1>
          <p className="text-neutral-600 mt-1 sm:mt-2 text-sm sm:text-base">
            Manage your account information and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 sm:p-6">
              <div className="text-center">
                <ImageUpload
                  variant="profile"
                  currentImage={profileData?.profilePicture || user?.profilePicture}
                  onImageUpload={handleImageUpload}
                  onImageRemove={handleImageRemove}
                  disabled={imageUploading}
                  maxSizeMB={5}
                  className="mx-auto mb-4"
                />
                <h2 className="text-lg sm:text-xl font-semibold text-primary-900 truncate">{profileData?.name || user?.name}</h2>
                <p className="text-neutral-500 text-sm sm:text-base truncate">{profileData?.email || user?.email}</p>
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-green-500" />
                  <span className="text-xs sm:text-sm text-green-600 font-medium">
                    {(profileData?.role || user?.role) === 'ROLE_ADMIN' ? 'Administrator' : 'Verified User'}
                  </span>
                </div>
              </div>

              {/* Account Stats */}
              <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-neutral-200">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-primary-900">12</div>
                    <div className="text-xs sm:text-sm text-neutral-500">Total Requests</div>
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-success">8</div>
                    <div className="text-xs sm:text-sm text-neutral-500">Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-primary-900 mb-4 sm:mb-6">
                Personal Information
              </h3>
              
              {!isEditing ? (
                /* Read-only Profile Display */
                <div className="space-y-4 sm:space-y-6">
                  {/* Name Display */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="input-field pl-10 bg-gray-50 text-gray-900">
                        {profileData?.name || user?.name || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  {/* Email Display */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="input-field pl-10 bg-gray-50 text-gray-900">
                        {profileData?.email || user?.email || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  {/* Phone Display */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="input-field pl-10 bg-gray-50 text-gray-900">
                        {profileData?.phone || user?.phone || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  {/* Address Display */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pickup Address
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                        <MapPin className="h-5 w-5 text-gray-400" />
                      </div>
                      <div className="input-field pl-10 bg-gray-50 text-gray-900 min-h-[100px] whitespace-pre-wrap">
                        {profileData?.pickupAddress || user?.pickupAddress || 'Not provided'}
                      </div>
                    </div>
                  </div>

                  {/* Edit Button */}
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleEditClick}
                      className="btn-primary flex items-center"
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit Profile
                    </button>
                  </div>
                </div>
              ) : (
                /* Editable Profile Form */
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
                  {/* Name Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('name', { required: 'Name is required' })}
                        type="text"
                        className="input-field pl-10"
                        placeholder="Enter your full name"
                      />
                    </div>
                    {errors.name && (
                      <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                    )}
                  </div>

                  {/* Email Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('email', {
                          required: 'Email is required',
                          pattern: {
                            value: /^\S+@\S+$/i,
                            message: 'Invalid email address'
                          }
                        })}
                        type="email"
                        className="input-field pl-10"
                        placeholder="Enter your email"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Phone Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        {...register('phone', {
                          pattern: {
                            value: /^[0-9]{10,15}$/,
                            message: 'Invalid phone number'
                          }
                        })}
                        type="tel"
                        className="input-field pl-10"
                        placeholder="Enter your phone number"
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
                    )}
                  </div>

                  {/* Address Field */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Pickup Address
                    </label>
                    <div className="relative">
                      <div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none">
                        <MapPin className="h-5 w-5 text-gray-400" />
                      </div>
                      <textarea
                        {...register('pickupAddress')}
                        rows={4}
                        className="input-field pl-10 resize-none"
                        placeholder="Enter your complete address for pickup"
                      />
                    </div>
                    {errors.pickupAddress && (
                      <p className="mt-1 text-sm text-red-600">{errors.pickupAddress.message}</p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex justify-end space-x-3">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                    >
                      {loading ? (
                        <>
                          <LoadingSpinner size="small" />
                          <span className="ml-2">Saving...</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Security Section */}
            <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">
                Account Security
              </h3>
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-gray-900 text-sm sm:text-base">Email Verification</h4>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {(profileData?.emailVerified || user?.emailVerified) ? 'Your email is verified' : 'Verify your email address'}
                    </p>
                  </div>
                  <div className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium flex-shrink-0 self-start sm:self-center ${
                    (profileData?.emailVerified || user?.emailVerified)
                      ? 'text-green-600 bg-green-100' 
                      : 'text-yellow-600 bg-yellow-100'
                  }`}>
                    {(profileData?.emailVerified || user?.emailVerified) ? 'Verified' : 'Pending'}
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-gray-900 text-sm sm:text-base">Phone Verification</h4>
                    <p className="text-xs sm:text-sm text-gray-500">
                      {(profileData?.phoneVerified || user?.phoneVerified) ? 'Your phone is verified' : 'Verify your phone number'}
                    </p>
                  </div>
                  <div className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium flex-shrink-0 self-start sm:self-center ${
                    (profileData?.phoneVerified || user?.phoneVerified)
                      ? 'text-green-600 bg-green-100' 
                      : 'text-yellow-600 bg-yellow-100'
                  }`}>
                    {(profileData?.phoneVerified || user?.phoneVerified) ? 'Verified' : 'Pending'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;