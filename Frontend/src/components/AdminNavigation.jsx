import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  Settings, 
  BarChart3,
  Calendar,
  Truck
} from 'lucide-react';

const AdminNavigation = () => {
  const location = useLocation();

  const navigationItems = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: LayoutDashboard,
      description: 'Overview and statistics'
    },
    {
      name: 'Request Management',
      href: '/admin/requests',
      icon: Package,
      description: 'Manage e-waste requests'
    },
    {
      name: 'User Management',
      href: '/admin/users',
      icon: Users,
      description: 'Manage users and permissions'
    },
    {
      name: 'Pickup Person Management',
      href: '/admin/pickup-persons',
      icon: Truck,
      description: 'Manage pickup personnel'
    },
    {
      name: 'Reports & Analytics',
      href: '/admin/reports',
      icon: BarChart3,
      description: 'View detailed reports and analytics'
    }
  ];

  const isActive = (href) => {
    if (href === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(href);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6 mb-8">
      <h2 className="text-lg font-semibold text-primary-900 mb-4">Admin Navigation</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`p-4 border rounded-lg transition-all duration-200 hover:shadow-md ${
                active
                  ? 'border-primary-300 bg-primary-50 shadow-sm'
                  : 'border-neutral-200 hover:border-primary-200 hover:bg-primary-25'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-lg ${
                  active ? 'bg-primary-100' : 'bg-neutral-100'
                }`}>
                  <Icon className={`h-5 w-5 ${
                    active ? 'text-primary-700' : 'text-neutral-600'
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-sm font-medium ${
                    active ? 'text-primary-900' : 'text-neutral-900'
                  }`}>
                    {item.name}
                  </h3>
                  <p className={`text-xs truncate ${
                    active ? 'text-primary-600' : 'text-neutral-500'
                  }`}>
                    {item.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminNavigation;
