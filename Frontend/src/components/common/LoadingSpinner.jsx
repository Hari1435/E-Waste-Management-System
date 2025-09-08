import React from 'react';
import Lottie from 'lottie-react';
import recycleAnimation from '../../Animations/Recycle.json';

const LoadingSpinner = ({ size = 'default', text = 'Loading...', fullScreen = false }) => {
  const sizeClasses = {
    small: 'w-16 h-16',      // 64px - for inline/button loading
    default: 'w-32 h-32',    // 128px - for general loading
    large: 'w-48 h-48',      // 192px - for full page loading
    xlarge: 'w-64 h-64'      // 256px - for very large screens
  };

  const containerClasses = fullScreen 
    ? "fixed inset-0 flex flex-col items-center justify-center bg-white bg-opacity-90 z-50 space-y-6"
    : "flex flex-col items-center justify-center min-h-[300px] space-y-6";

  const textSize = size === 'large' || size === 'xlarge' ? 'text-lg' : 'text-sm';

  return (
    <div className={containerClasses}>
      <div className={`${sizeClasses[size]} flex items-center justify-center`}>
        <Lottie 
          animationData={recycleAnimation}
          loop={true}
          autoplay={true}
          className="w-full h-full"
        />
      </div>
      {text && (
        <p className={`text-neutral-600 ${textSize} font-medium text-center max-w-xs`}>
          {text}
        </p>
      )}
    </div>
  );
};

export default LoadingSpinner;