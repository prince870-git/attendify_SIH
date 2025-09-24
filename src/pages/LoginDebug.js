import React from "react";
import { auth, googleProvider, facebookProvider, microsoftProvider } from "../firebase";
import { signInWithPopup } from "firebase/auth";

export default function LoginDebug() {
  const loginWithGoogle = async () => {
    try {
      console.log("🔍 Attempting Google login...");
      const result = await signInWithPopup(auth, googleProvider);
      console.log("✅ Google login success:", result.user);
      alert("Google Login Successful!");
    } catch (err) {
      console.error("❌ Google Login Error:", err);
      alert(`Google login failed: ${err.message}\n\nCheck console for details.`);
    }
  };

  const loginWithFacebook = async () => {
    try {
      console.log("🔍 Attempting Facebook login...");
      const result = await signInWithPopup(auth, facebookProvider);
      console.log("✅ Facebook login success:", result.user);
      alert("Facebook Login Successful!");
    } catch (err) {
      console.error("❌ Facebook Login Error:", err);
      alert(`Facebook login failed: ${err.message}\n\nCheck console for details.`);
    }
  };

  const loginWithMicrosoft = async () => {
    try {
      console.log("🔍 Attempting Microsoft login...");
      const result = await signInWithPopup(auth, microsoftProvider);
      console.log("✅ Microsoft login success:", result.user);
      alert("Microsoft Login Successful!");
    } catch (err) {
      console.error("❌ Microsoft Login Error:", err);
      alert(`Microsoft login failed: ${err.message}\n\nCheck console for details.`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">Smart Attendance Login</h1>
        <p className="text-gray-600 text-center mb-6">Debug Version - Check console for errors</p>
        
        <div className="space-y-4">
          <button 
            onClick={loginWithGoogle} 
            className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-lg font-medium transition-colors"
          >
            Login with Google
          </button>
          
          <button 
            onClick={loginWithFacebook} 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
          >
            Login with Facebook
          </button>
          
          <button 
            onClick={loginWithMicrosoft} 
            className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors"
          >
            Login with Microsoft
          </button>
        </div>

        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-semibold text-yellow-800 mb-2">Debug Instructions:</h3>
          <ol className="text-sm text-yellow-700 space-y-1">
            <li>1. Open browser console (F12)</li>
            <li>2. Click any login button</li>
            <li>3. Check console for error messages</li>
            <li>4. Look for specific error codes</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
