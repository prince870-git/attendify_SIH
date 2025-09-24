# API Configuration

This document describes how API keys are configured in the attendance management system.

## Google API Key

The Google API key `AIzaSyDr70njWcY5t-JXDiGV9mD9iH_nc7l5G68` has been integrated for face recognition features.

### Configuration Files

1. **Environment Variables** (`.env`):
   ```
   REACT_APP_GOOGLE_API_KEY=AIzaSyDr70njWcY5t-JXDiGV9mD9iH_nc7l5G68
   ```

2. **Configuration Utility** (`src/lib/config.js`):
   - Centralized configuration management
   - Google API initialization
   - Face recognition settings

3. **HTML Integration** (`public/index.html`):
   - Google API script loaded with the key
   - Available globally for face recognition features

### Features Using Google API

- **Face Recognition**: Camera-based attendance marking
- **Student Detection**: AI-powered student identification
- **Confidence Scoring**: Advanced face matching algorithms

### Configuration Status

The dashboard now includes a configuration status component that shows:
- ✅ Google API (Face Recognition) - Configured
- ⚠️ Base44 API - Not Configured (optional)

### Usage

The Google API is automatically initialized when the camera attendance view is opened. The system will:
1. Load the Google API script
2. Initialize face detection capabilities
3. Enable AI-powered attendance marking

### Troubleshooting

If face recognition features are not working:
1. Check browser console for Google API errors
2. Verify the API key is correctly set in `.env`
3. Ensure camera permissions are granted
4. Check network connectivity

The system will show warnings if the Google API fails to load, but basic attendance features will still work.
