import React, { useState, useEffect } from 'react';

export default function SimpleTest() {
  const [firebaseStatus, setFirebaseStatus] = useState('Loading...');
  const [error, setError] = useState(null);

  useEffect(() => {
    const testFirebase = async () => {
      try {
        console.log('🧪 Testing Firebase import...');
        
        // Test Firebase import
        const { auth, googleProvider } = await import('../firebase');
        console.log('✅ Firebase imported successfully');
        console.log('Auth object:', auth);
        console.log('Google provider:', googleProvider);
        
        setFirebaseStatus('✅ Firebase imported successfully');
        
        // Test auth object
        if (auth && auth.app) {
          console.log('✅ Auth object is valid');
          console.log('Auth app options:', auth.app.options);
          setFirebaseStatus('✅ Firebase is working correctly');
        } else {
          setError('❌ Auth object is invalid');
        }
        
      } catch (err) {
        console.error('❌ Firebase import error:', err);
        setError(`❌ Firebase Error: ${err.message}`);
        setFirebaseStatus('❌ Firebase failed to load');
      }
    };

    testFirebase();
  }, []);

  const testGoogleLogin = async () => {
    try {
      console.log('🧪 Testing Google login...');
      const { auth, googleProvider } = await import('../firebase');
      const { signInWithPopup } = await import('firebase/auth');
      
      console.log('Attempting Google login...');
      const result = await signInWithPopup(auth, googleProvider);
      console.log('✅ Google login successful:', result.user);
      alert('Google login successful!');
      
    } catch (err) {
      console.error('❌ Google login error:', err);
      alert(`Google login failed: ${err.message}\n\nError code: ${err.code}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 text-center">Firebase Simple Test</h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Firebase Status</h2>
          <div className="p-4 bg-gray-50 rounded">
            <p className="font-mono text-sm">{firebaseStatus}</p>
            {error && (
              <p className="text-red-600 font-mono text-sm mt-2">{error}</p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Google Login</h2>
          <button
            onClick={testGoogleLogin}
            className="w-full bg-red-500 hover:bg-red-600 text-white px-4 py-3 rounded-lg font-medium"
          >
            Test Google Login
          </button>
        </div>

        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          <h3 className="font-semibold mb-2">Instructions:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm">
            <li>Open browser console (F12)</li>
            <li>Check the Firebase status above</li>
            <li>Click "Test Google Login"</li>
            <li>Look for error messages in console</li>
            <li>Tell me what error you see</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
