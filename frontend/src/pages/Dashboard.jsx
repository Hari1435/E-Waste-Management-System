import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
  SidebarTrigger,
} from '@/components/ui/sidebar';
import {
  Home,
  Recycle,
  MapPin,
  BarChart3,
  Settings,
  User,
  LogOut,
  Smartphone,
  Award,
  Leaf,
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: Home,
      id: 'dashboard',
    },
    {
      title: 'Dispose E-Waste',
      icon: Recycle,
      id: 'dispose',
    },
    {
      title: 'Drop-off Locations',
      icon: MapPin,
      id: 'locations',
    },
    {
      title: 'Reports',
      icon: BarChart3,
      id: 'reports',
    },
    {
      title: 'Rewards',
      icon: Award,
      id: 'rewards',
    },
  ];

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h2>
              <p className="text-gray-600">Welcome back, {user?.name}! Here's your e-waste management overview.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Disposed</CardTitle>
                  <Recycle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">e-waste items</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Environmental Impact</CardTitle>
                  <Leaf className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0 kg</div>
                  <p className="text-xs text-muted-foreground">CO2 saved</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Rewards Earned</CardTitle>
                  <Award className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground">points</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Get started with e-waste management</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <Button 
                    className="h-20 flex flex-col gap-2"
                    onClick={() => setActiveSection('dispose')}
                  >
                    <Smartphone className="h-6 w-6" />
                    <span>Dispose E-Waste</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col gap-2"
                    onClick={() => setActiveSection('locations')}
                  >
                    <MapPin className="h-6 w-6" />
                    <span>Find Drop-off Location</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col gap-2"
                    onClick={() => setActiveSection('reports')}
                  >
                    <BarChart3 className="h-6 w-6" />
                    <span>View Reports</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    className="h-20 flex flex-col gap-2"
                    onClick={() => setActiveSection('rewards')}
                  >
                    <Award className="h-6 w-6" />
                    <span>View Rewards</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      
      case 'dispose':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Dispose E-Waste</h2>
              <p className="text-gray-600">Schedule a pickup or find the nearest drop-off location.</p>
            </div>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Recycle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">E-Waste Disposal</h3>
                  <p className="text-gray-600 mb-4">This feature is coming soon!</p>
                  <Button>Schedule Pickup</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      
      case 'locations':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Drop-off Locations</h2>
              <p className="text-gray-600">Find the nearest e-waste collection centers.</p>
            </div>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <MapPin className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Location Finder</h3>
                  <p className="text-gray-600 mb-4">This feature is coming soon!</p>
                  <Button>Find Locations</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      
      case 'reports':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Reports</h2>
              <p className="text-gray-600">View your e-waste disposal history and environmental impact.</p>
            </div>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <BarChart3 className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Analytics & Reports</h3>
                  <p className="text-gray-600 mb-4">This feature is coming soon!</p>
                  <Button>View Reports</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      
      case 'rewards':
        return (
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Rewards</h2>
              <p className="text-gray-600">Track your points and redeem rewards for responsible e-waste disposal.</p>
            </div>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <Award className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Rewards Program</h3>
                  <p className="text-gray-600 mb-4">This feature is coming soon!</p>
                  <Button>View Rewards</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2 px-4 py-2">
              <Recycle className="h-6 w-6 text-green-600" />
              <span className="font-bold text-green-600">E-Waste Manager</span>
            </div>
          </SidebarHeader>
          
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setActiveSection(item.id)}
                        isActive={activeSection === item.id}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Account</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <User className="h-4 w-4" />
                      <span>Profile</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton>
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout}>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <div className="px-4 py-2 text-xs text-muted-foreground">
              Logged in as {user?.name}
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center px-4">
              <SidebarTrigger />
              <div className="ml-auto flex items-center space-x-4">
                {/* Admin Access Button */}
                {(user?.roles?.includes('ADMIN') || user?.roles?.includes('ROLE_ADMIN')) && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.location.href = '/admin'}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    Admin Panel
                  </Button>
                )}
                <span className="text-sm text-muted-foreground">
                  Welcome, {user?.name}!
                </span>
              </div>
            </div>
          </header>
          
          <div className="flex-1 p-6">
            {renderContent()}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
};

export default Dashboard;