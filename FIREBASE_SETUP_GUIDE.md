# 🔥 Firebase Authentication Setup Guide

## Current Status
- ✅ Firebase SDK installed
- ✅ Your API key added: `AIzaSyDr70njWcY5t-JXDiGV9mD9iH_nc7l5G68`
- ✅ Debug page created: `http://localhost:3000/login-debug`
- ❌ OAuth providers not configured yet

## 🚀 Step-by-Step Setup

### 1. Google Login Setup

**Go to Firebase Console:**
1. Visit [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create one)
3. Go to **Authentication** → **Sign-in method**
4. Click **Google** → **Enable**
5. Choose a support email
6. Click **Save**

**Add Authorized Domains:**
1. In Firebase Console → **Authentication** → **Settings** → **Authorized Domains**
2. Add `localhost` (for local testing)
3. Add your production domain when ready

### 2. Facebook Login Setup

**Create Facebook App:**
1. Go to [Facebook Developer Console](https://developers.facebook.com/)
2. Create a new app → **Facebook Login** → **Web**
3. Copy **App ID** and **App Secret**

**Configure in Firebase:**
1. Firebase Console → **Authentication** → **Sign-in method** → **Facebook**
2. Enable Facebook
3. Paste **App ID** and **App Secret**
4. Copy the **OAuth redirect URI** from Firebase
5. In Facebook app settings, add the redirect URI

### 3. Microsoft Login Setup

**Create Azure App:**
1. Go to [Azure Portal](https://portal.azure.com/)
2. **Azure Active Directory** → **App registrations** → **New registration**
3. Copy **Client ID** and **Tenant ID**

**Configure in Firebase:**
1. Firebase Console → **Authentication** → **Sign-in method** → **Microsoft**
2. Enable Microsoft
3. Add **Client ID** and **Client Secret**
4. Add the redirect URI from Firebase

## 🧪 Testing Your Setup

### Debug Page
Visit: `http://localhost:3000/login-debug`

**What to do:**
1. Open browser console (F12)
2. Click "Login with Google"
3. Check console for error messages

### Expected Results

**✅ If configured correctly:**
- Popup window opens
- You can authenticate
- Success message appears

**❌ If not configured:**
- Error in console like:
  - `auth/operation-not-allowed` (provider not enabled)
  - `auth/unauthorized-domain` (domain not authorized)
  - `auth/invalid-api-key` (wrong API key)

## 🔧 Common Error Fixes

### Error: `auth/operation-not-allowed`
**Fix:** Enable the provider in Firebase Console

### Error: `auth/unauthorized-domain`
**Fix:** Add your domain to authorized domains in Firebase

### Error: `auth/invalid-api-key`
**Fix:** Check your Firebase project configuration

### Error: `auth/project-not-found`
**Fix:** Verify your project ID is correct

## 📋 Quick Checklist

- [ ] Google provider enabled in Firebase
- [ ] Facebook provider enabled in Firebase (if using)
- [ ] Microsoft provider enabled in Firebase (if using)
- [ ] `localhost` added to authorized domains
- [ ] Correct API key in firebase.js
- [ ] Test with debug page

## 🎯 Next Steps

1. **Configure Google first** (easiest to test)
2. **Test with debug page** at `http://localhost:3000/login-debug`
3. **Check console for errors**
4. **Fix any configuration issues**
5. **Add other providers as needed**

## 📞 Need Help?

If you get stuck, share:
1. The exact error message from console
2. Which provider you're testing
3. What you see in Firebase Console

Your API key is already set up, so you just need to enable the providers! 🚀
