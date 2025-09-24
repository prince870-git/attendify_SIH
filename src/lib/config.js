// Configuration utility for API keys and app settings
export const config = {
  // Google API Configuration
  googleApiKey: process.env.REACT_APP_GOOGLE_API_KEY || 'AIzaSyDr70njWcY5t-JXDiGV9mD9iH_nc7l5G68',
  
  // API Configuration
  apiBaseUrl: process.env.REACT_APP_API_BASE_URL || 'https://app.base44.com/api',
  apiKey: process.env.REACT_APP_API_KEY || 'your-api-key-here',
  
  // Face Recognition Configuration
  faceRecognition: {
    confidenceThreshold: 0.8,
    minMatchCount: 3,
    detectionInterval: 1000
  },
  
  // Camera Configuration
  camera: {
    videoConstraints: {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode: 'user'
    }
  }
};

// Google API initialization
export const initializeGoogleAPI = () => {
  if (typeof window !== 'undefined' && !window.google) {
    const script = document.createElement('script');
    script.src = `https://apis.google.com/js/api.js?key=${config.googleApiKey}`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
    
    return new Promise((resolve, reject) => {
      script.onload = () => resolve(window.google);
      script.onerror = reject;
    });
  }
  return Promise.resolve(window.google);
};

// Google Vision API helper
export const detectFaces = async (imageData) => {
  try {
    await initializeGoogleAPI();
    
    if (!window.google || !window.google.ml) {
      throw new Error('Google ML API not available');
    }
    
    // This would be implemented based on your specific face detection needs
    // For now, returning a mock response
    return {
      faces: [],
      error: null
    };
  } catch (error) {
    console.error('Face detection error:', error);
    return {
      faces: [],
      error: error.message
    };
  }
};
