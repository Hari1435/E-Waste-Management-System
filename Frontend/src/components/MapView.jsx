import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, ExternalLink, X, Maximize2 } from 'lucide-react';

const MapView = ({ address, title = "Pickup Location", onClose, className = "" }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [mapError, setMapError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [coordinates, setCoordinates] = useState(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Encode address for URL
  const encodedAddress = encodeURIComponent(address || '');
  
  // OpenStreetMap URLs
  const openStreetMapUrl = `https://www.openstreetmap.org/search?query=${encodedAddress}`;
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;

  // Geocode address using Nominatim (OpenStreetMap's geocoding service)
  const geocodeAddress = async (address) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lng: parseFloat(data[0].lon),
          displayName: data[0].display_name
        };
      }
      return null;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  // Initialize map
  const initializeMap = async () => {
    if (!address || !mapContainerRef.current) return;

    setIsLoading(true);
    setMapError(false);

    try {
      // Geocode the address
      const coords = await geocodeAddress(address);
      
      if (!coords) {
        setMapError(true);
        setIsLoading(false);
        return;
      }

      setCoordinates(coords);

      // Create OpenStreetMap iframe
      const mapHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
          <style>
            body { margin: 0; padding: 0; }
            #map { height: 100vh; width: 100%; }
          </style>
        </head>
        <body>
          <div id="map"></div>
          <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
          <script>
            const map = L.map('map').setView([${coords.lat}, ${coords.lng}], 15);
            
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '© OpenStreetMap contributors',
              maxZoom: 19
            }).addTo(map);
            
            const marker = L.marker([${coords.lat}, ${coords.lng}]).addTo(map);
            marker.bindPopup(\`
              <div style="font-family: Arial, sans-serif;">
                <strong>${title}</strong><br>
                <small>${coords.displayName}</small>
              </div>
            \`).openPopup();
          </script>
        </body>
        </html>
      `;

      // Create blob URL for the map
      const blob = new Blob([mapHtml], { type: 'text/html' });
      const mapUrl = URL.createObjectURL(blob);
      
      // Update iframe src
      const iframe = mapContainerRef.current.querySelector('iframe');
      if (iframe) {
        iframe.src = mapUrl;
        iframe.onload = () => {
          setIsLoading(false);
          // Clean up blob URL after a delay
          setTimeout(() => URL.revokeObjectURL(mapUrl), 1000);
        };
      }

    } catch (error) {
      console.error('Map initialization error:', error);
      setMapError(true);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeMap();
  }, [address]);

  const openInMaps = () => {
    if (coordinates) {
      window.open(`https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lng}&zoom=15`, '_blank');
    } else {
      window.open(openStreetMapUrl, '_blank');
    }
  };

  const getDirections = () => {
    if (coordinates) {
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${coordinates.lat},${coordinates.lng}`, '_blank');
    } else {
      window.open(directionsUrl, '_blank');
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (!address) {
    return (
      <div className={`bg-gray-50 border border-gray-200 rounded-lg p-6 text-center ${className}`}>
        <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-3" />
        <p className="text-gray-500">No address provided for this pickup request</p>
      </div>
    );
  }

  return (
    <>
      {/* Map Container */}
      <div className={`bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm ${className} ${isFullscreen ? 'fixed inset-4 z-50 shadow-2xl' : ''}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-4 py-3 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5" />
              <h3 className="font-semibold text-sm">{title}</h3>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleFullscreen}
                className="p-1 hover:bg-white/20 rounded transition-colors"
                title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
              >
                <Maximize2 className="h-4 w-4" />
              </button>
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-white/20 rounded transition-colors"
                  title="Close map"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
          <p className="text-xs text-primary-100 mt-1 truncate" title={address}>
            {address}
          </p>
        </div>

        {/* Map Content */}
        <div className={`relative ${isFullscreen ? 'h-full' : 'h-64 sm:h-80'}`} ref={mapContainerRef}>
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
              <div className="text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-2"></div>
                <p className="text-sm text-gray-500">Loading map...</p>
              </div>
            </div>
          )}

          {mapError ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
              <div className="text-center p-4">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-3">Unable to load map</p>
                <button
                  onClick={openInMaps}
                  className="inline-flex items-center px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in OpenStreetMap
                </button>
              </div>
            </div>
          ) : (
            <iframe
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              title={`OpenStreetMap showing ${address}`}
            />
          )}
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={openInMaps}
              className="inline-flex items-center px-3 py-2 bg-white border border-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open in OpenStreetMap
            </button>
            <button
              onClick={getDirections}
              className="inline-flex items-center px-3 py-2 bg-primary-600 text-white text-sm rounded-lg hover:bg-primary-700 transition-colors"
            >
              <Navigation className="h-4 w-4 mr-2" />
              Get Directions
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Overlay */}
      {isFullscreen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={toggleFullscreen}
        />
      )}
    </>
  );
};

export default MapView;
