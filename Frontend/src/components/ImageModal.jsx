import React, { useEffect } from 'react';
import { X, ZoomIn, ZoomOut, RotateCw, Download } from 'lucide-react';
import { createPortal } from 'react-dom';

const ImageModal = ({ 
  isOpen, 
  onClose, 
  imageUrl, 
  imageLabel, 
  imageType 
}) => {
  const [zoom, setZoom] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);
  const [position, setPosition] = React.useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = React.useState(false);
  const [dragStart, setDragStart] = React.useState({ x: 0, y: 0 });

  // Debug logging
  React.useEffect(() => {
    if (isOpen) {
      console.log('🎭 ImageModal opened with:', { isOpen, imageUrl, imageLabel, imageType });
    }
  }, [isOpen, imageUrl, imageLabel, imageType]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case '+':
        case '=':
          e.preventDefault();
          handleZoomIn();
          break;
        case '-':
          e.preventDefault();
          handleZoomOut();
          break;
        case 'r':
        case 'R':
          e.preventDefault();
          handleRotate();
          break;
        default:
          break;
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  // Reset zoom and position when modal opens
  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setPosition({ x: 0, y: 0 });
    }
  }, [isOpen, imageUrl]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 5));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.1));
  };

  const handleRotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${imageType || 'image'}_${imageLabel || 'view'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleMouseDown = (e) => {
    if (zoom > 1) {
      setIsDragging(true);
      setDragStart({
        x: e.clientX - position.x,
        y: e.clientY - position.y
      });
    }
  };

  const handleMouseMove = (e) => {
    if (isDragging && zoom > 1) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Touch support for mobile
  const handleTouchStart = (e) => {
    if (zoom > 1 && e.touches.length === 1) {
      setIsDragging(true);
      setDragStart({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y
      });
    }
  };

  const handleTouchMove = (e) => {
    if (isDragging && zoom > 1 && e.touches.length === 1) {
      e.preventDefault();
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y
      });
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  if (!isOpen) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-[9999] p-2 sm:p-4"
      onClick={onClose}
    >
      {/* Header */}
      <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 z-10">
        <div className="text-white">
          <h3 className="text-base sm:text-lg font-semibold truncate">{imageLabel || 'Device Image'}</h3>
          <p className="text-xs sm:text-sm text-gray-300 capitalize">{imageType || 'Unknown'} View</p>
        </div>
        
        {/* Controls */}
        <div className="flex items-center gap-1 sm:gap-2 flex-wrap">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomOut();
            }}
            className="p-1.5 sm:p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            title="Zoom Out (-)"
          >
            <ZoomOut size={16} className="sm:w-5 sm:h-5" />
          </button>
          
          <span className="text-white text-xs sm:text-sm min-w-[45px] sm:min-w-[60px] text-center">
            {Math.round(zoom * 100)}%
          </span>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleZoomIn();
            }}
            className="p-1.5 sm:p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            title="Zoom In (+)"
          >
            <ZoomIn size={16} className="sm:w-5 sm:h-5" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRotate();
            }}
            className="p-1.5 sm:p-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors"
            title="Rotate (R)"
          >
            <RotateCw size={16} className="sm:w-5 sm:h-5" />
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleReset();
            }}
            className="px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-lg transition-colors text-xs sm:text-sm"
            title="Reset View"
          >
            Reset
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDownload();
            }}
            className="p-1.5 sm:p-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors"
            title="Download Image"
          >
            <Download size={16} className="sm:w-5 sm:h-5" />
          </button>
          
          <button
            onClick={onClose}
            className="p-1.5 sm:p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            title="Close (Esc)"
          >
            <X size={16} className="sm:w-5 sm:h-5" />
          </button>
        </div>
      </div>

      {/* Image Container */}
      <div 
        className="relative w-full h-full flex items-center justify-center overflow-hidden px-2 sm:px-4"
        onClick={(e) => e.stopPropagation()}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default' }}
      >
        <img
          src={imageUrl}
          alt={imageLabel || 'Device Image'}
          className="max-w-none transition-transform duration-200 select-none"
          style={{
            transform: `scale(${zoom}) rotate(${rotation}deg) translate(${position.x / zoom}px, ${position.y / zoom}px)`,
            maxHeight: 'calc(100vh - 120px)',
            maxWidth: 'calc(100vw - 16px)',
            minHeight: '200px'
          }}
          draggable={false}
          onError={(e) => {
            e.target.src = '/api/placeholder/400/300';
          }}
        />
      </div>

      {/* Instructions */}
      <div className="absolute bottom-2 sm:bottom-4 left-1/2 transform -translate-x-1/2 text-white text-xs sm:text-sm bg-black bg-opacity-50 px-2 sm:px-4 py-1 sm:py-2 rounded-lg">
        <div className="flex items-center gap-2 sm:gap-4 text-xs">
          <span className="hidden sm:inline">ESC: Close</span>
          <span>+/-: Zoom</span>
          <span className="hidden sm:inline">R: Rotate</span>
          {zoom > 1 && <span className="hidden sm:inline">Drag: Pan</span>}
        </div>
      </div>

      {/* Debug indicator for ImageModal */}
      <div className="absolute top-20 right-4 bg-green-600 text-white p-2 rounded text-xs z-10">
        ImageModal Active: {imageLabel}
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default ImageModal;
