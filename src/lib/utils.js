import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function createPageUrl(pageName) {
  const routes = {
    'Dashboard': '/dashboard',
    'Students': '/students',
    'Attendance': '/attendance',
    'Reports': '/reports',
    'Classes': '/classes',
    'MyProfile': '/my-profile',
    'NotificationCenter': '/notifications',
    'Schedule': '/schedule',
    'Copilot': '/copilot'
  };
  return routes[pageName] || '/';
}
