import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider } from "firebase/auth";

// Firebase configuration - Demo project
// NOTE: This is a demo configuration. For production, replace with your actual Firebase project config
const firebaseConfig = {
  apiKey: "AIzaSyDr70njWcY5t-JXDiGV9mD9iH_nc7l5G68",
  authDomain: "demo-project-12345.firebaseapp.com",
  projectId: "demo-project-12345",
  storageBucket: "demo-project-12345.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef1234567890abcdef"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// OAuth Providers
export const googleProvider = new GoogleAuthProvider();
export const facebookProvider = new FacebookAuthProvider();
export const microsoftProvider = new OAuthProvider('microsoft.com');

// Configure providers with proper scopes
googleProvider.addScope('email');
googleProvider.addScope('profile');

facebookProvider.addScope('email');
facebookProvider.addScope('public_profile');

microsoftProvider.addScope('user.read');
microsoftProvider.addScope('email');
microsoftProvider.addScope('profile');

// For development - you can use Firebase emulator
if (process.env.NODE_ENV === 'development') {
  // Uncomment the lines below if you want to use Firebase emulator for development
  // import { connectAuthEmulator } from "firebase/auth";
  // connectAuthEmulator(auth, "http://localhost:9099");
}