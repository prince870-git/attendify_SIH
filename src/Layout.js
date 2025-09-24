import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarFooter, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger
} from "./components/ui/sidebar";
import { LayoutDashboard, Users, UserCheck, BarChart3, BookOpen, GraduationCap, Bell, CalendarDays, LogOut, Settings, Code } from "lucide-react";
import { createPageUrl } from "./lib/utils";
import { Button } from "./components/ui/button";

const adminNav = [
  { title: "Dashboard", url: createPageUrl("Dashboard"), icon: LayoutDashboard },
  { title: "Students", url: createPageUrl("Students"), icon: Users },
  { title: "Smart Attendance", url: createPageUrl("Attendance"), icon: UserCheck },
  { title: "Analytics & Reports", url: createPageUrl("Reports"), icon: BarChart3 },
  { title: "Classes", url: createPageUrl("Classes"), icon: BookOpen },
  { title: "Class Schedule", url: createPageUrl("Schedule"), icon: CalendarDays },
  { title: "Notifications", url: createPageUrl("NotificationCenter"), icon: Bell },
  { title: "API Integration", url: "/api-integration", icon: Code },
];


export default function Layout({ children, currentPageName, user, onLogout }) {
  const location = useLocation();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      // Fallback logout
      localStorage.removeItem('user');
      window.location.reload();
    }
  };

  // As requested, all users will see the teacher's navigation panel.
  const navigationItems = adminNav;

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-50">
        <Sidebar className="border-r border-slate-200 bg-white">
          {/* Header */}
          <SidebarHeader className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Attendify
                </h2>
                <p className="text-xs text-slate-500">
                  Smart Attendance System
                </p>
              </div>
            </div>
          </SidebarHeader>
          
          {/* Navigation */}
          <SidebarContent className="p-4">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-2 py-2">
                Menu
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => {
                    const isActive = location.pathname === item.url;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`
                            group relative rounded-lg transition-all duration-200 px-3 py-2
                            ${isActive 
                              ? `bg-indigo-100 text-indigo-700 font-semibold` 
                              : 'hover:bg-slate-100 text-slate-600'
                            }
                          `}
                        >
                          <Link to={item.url} className="flex items-center gap-3 w-full">
                            <item.icon className={`w-5 h-5 transition-all ${isActive ? 'text-indigo-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
                            <span className="flex-1 text-sm">
                              {item.title}
                            </span>
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          {/* Footer */}
          <SidebarFooter className="border-t border-slate-200 p-4">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                    <span className="text-slate-600 font-bold text-sm">
                      {user.full_name ? user.full_name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-slate-800 truncate">{user.full_name || user.email}</p>
                    <p className="text-xs text-slate-500 capitalize">
                      {user.role} Account
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-2">
                   <Button 
                    variant="ghost" 
                    size="sm" 
                    className="flex-1 text-slate-600 hover:bg-slate-100"
                  >
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleLogout}
                    className="flex-1 text-slate-600 hover:bg-red-50 hover:text-red-600"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </div>
            ) : (
                 <Button className="w-full" onClick={() => window.location.href = '/login'}>
                    Login
                </Button>
            )}
          </SidebarFooter>
        </Sidebar>

        {/* Main Content */}
        <main className="flex-1 flex flex-col overflow-hidden">
          {/* Mobile Header */}
          <header className="bg-white border-b border-slate-200 px-6 py-3 md:hidden">
            <div className="flex items-center justify-between">
               <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-lg font-bold text-slate-800">
                  Attendify
                </h1>
              </div>
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg" />
            </div>
          </header>

          {/* Page Content */}
          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}