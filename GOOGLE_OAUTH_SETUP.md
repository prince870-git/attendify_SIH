# 🔐 Google OAuth Setup Guide

## Current Status
- ✅ Google OAuth library installed (`@react-oauth/google`)
- ✅ Login component created with email/password + Google login
- ✅ Proper routing implemented
- ❌ Google Client ID needs to be configured

## 🚀 Setup Steps

### 1. Get Google OAuth Client ID

**Go to Google Cloud Console:**
1. Visit [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable Google+ API
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Choose **Web application**
6. Add authorized origins:
   - `http://localhost:3000` (for development)
   - Your production domain (when deployed)
7. Copy the **Client ID**

### 2. Update Your App

**Replace the placeholder in `src/index.js`:**
```javascript
// Change this line:
<GoogleOAuthProvider clientId="YOUR_GOOGLE_CLIENT_ID">

// To this (with your actual client ID):
<GoogleOAuthProvider clientId="123456789-abcdefghijklmnop.apps.googleusercontent.com">
```

### 3. Test the Login

**Email/Password Login:**
- **Admin:** `admin@attendance.com` / `admin123`
- **Teacher:** `teacher@attendance.com` / `teacher123`

**Google Login:**
- Click the Google login button
- Sign in with your Google account
- You'll be redirected to the dashboard

## 🎯 Features

### ✅ Email/Password Login
- Form validation
- Password visibility toggle
- Error handling
- Demo credentials provided

### ✅ Google OAuth Login
- One-click Google sign-in
- Automatic user data extraction
- Secure token handling
- Seamless redirect to dashboard

### ✅ Authentication Flow
- Persistent login (stored in localStorage)
- Automatic logout on page refresh if not authenticated
- Proper routing protection
- User data available throughout the app

## 🔧 Customization

### Add More Demo Users
Edit `src/pages/Login.js` in the `handleEmailLogin` function:
```javascript
} else if (email === "student@attendance.com" && password === "student123") {
  const userData = {
    uid: "student-user-123",
    displayName: "Student User",
    email: email,
    photoURL: "https://ui-avatars.com/api/?name=Student&background=random&color=fff",
    provider: "email"
  };
  
  localStorage.setItem('user', JSON.stringify(userData));
  navigate("/dashboard");
}
```

### Connect to Backend API
Replace the demo login logic with real API calls:
```javascript
const response = await fetch('/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
});

if (response.ok) {
  const userData = await response.json();
  localStorage.setItem('user', JSON.stringify(userData));
  navigate("/dashboard");
}
```

## 🚀 Ready to Use!

Your login system is now fully functional with:
- ✅ **Email/Password authentication**
- ✅ **Google OAuth integration**
- ✅ **Proper routing and navigation**
- ✅ **User session management**
- ✅ **Beautiful, responsive UI**

Just add your Google Client ID and you're ready to go! 🎉
