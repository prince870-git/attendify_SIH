import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { GraduationCap, Phone, Lock, Eye, EyeOff, LogIn } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Normalize phone number by removing all non-digit characters except +
  const normalizePhoneNumber = (phone) => {
    // Remove all non-digit characters except +
    let normalized = phone.replace(/[^\d+]/g, '');
    
    // If it doesn't start with +, add it
    if (!normalized.startsWith('+')) {
      normalized = '+' + normalized;
    }
    
    return normalized;
  };

  // Phone/password login
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Normalize phone number for consistent lookup
      const normalizedPhone = normalizePhoneNumber(phoneNumber);
      
      // Get users from localStorage
      const users = JSON.parse(localStorage.getItem('users') || '{}');
      
      // Debug logging
      console.log("🔍 Login Debug:");
      console.log("Original phone:", phoneNumber);
      console.log("Normalized phone:", normalizedPhone);
      console.log("Existing users:", Object.keys(users));
      console.log("User exists?", !!users[normalizedPhone]);
      console.log("Password matches?", users[normalizedPhone]?.password === password);
      
      // Check if user exists and password matches (using normalized phone)
      if (users[normalizedPhone] && users[normalizedPhone].password === password) {
        // Create current user session
        const currentUser = {
          uid: `user-${Date.now()}`,
          phoneNumber: normalizedPhone,
          displayName: `User ${normalizedPhone}`,
          role: users[normalizedPhone].role || 'teacher',
          provider: 'phone'
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log("✅ Login successful:", currentUser);
        navigate("/dashboard");
      } else {
        setError("Invalid phone number or password. Please check your credentials.");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <Card className="w-full max-w-md bg-white/90 backdrop-blur-sm shadow-xl border-0">
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold text-slate-800">Smart Attendance</CardTitle>
          <p className="text-slate-600 mt-2">Sign in to your account</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Phone/Password Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-medium text-slate-700">
                Phone Number
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium text-slate-700">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-12"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Signing in...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <LogIn className="w-4 h-4" />
                  Sign In
                </div>
              )}
            </Button>
          </form>

          {/* Register Link */}
          <div className="text-center">
            <p className="text-slate-600 text-sm">
              Don't have an account?{" "}
              <Link 
                to="/register" 
                className="text-indigo-600 hover:text-indigo-700 font-medium"
              >
                Create one here
              </Link>
            </p>
          </div>

          {/* Demo Info */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">How to use:</h4>
            <div className="text-sm text-blue-700">
              <p>• First, register with your phone number</p>
              <p>• Then login with the same credentials</p>
              <p>• Data is stored locally in your browser</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}