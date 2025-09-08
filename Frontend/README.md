# E-Waste Management Frontend

A modern, responsive React application for the E-Waste Management System built with Vite, Tailwind CSS, and React Router.

## 🚀 Features

- **Modern UI/UX**: Clean, responsive design with Tailwind CSS
- **Authentication**: JWT-based login/register system
- **Role-based Access**: Different interfaces for users and admins
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Real-time Notifications**: Toast notifications for user feedback
- **Form Validation**: Comprehensive form validation with react-hook-form
- **Loading States**: Smooth loading indicators throughout the app

## 🛠️ Tech Stack

- **React 19** - Frontend framework
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **React Hook Form** - Form handling and validation
- **React Hot Toast** - Toast notifications
- **Lucide React** - Beautiful icons
- **Framer Motion** - Animations (ready for future use)

## 📦 Installation

1. **Install dependencies:**
   ```bash
   cd Frontend
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm run dev
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## 🎨 UI Components

### Pages
- **Home** - Landing page with hero section and features
- **Login** - User authentication with demo credentials
- **Register** - User registration form
- **Dashboard** - User dashboard with stats and recent requests
- **Profile** - User profile management
- **Admin Dashboard** - Admin interface (Milestone 3)
- **E-Waste Request** - Request submission form (Milestone 2)

### Components
- **Navbar** - Responsive navigation with user menu
- **Footer** - Site footer with links and contact info
- **LoadingSpinner** - Reusable loading component

## 🔐 Authentication

The app includes a complete authentication system:

- **JWT Token Management** - Automatic token handling
- **Protected Routes** - Route guards for authenticated users
- **Role-based Access** - Admin and user role separation
- **Auto-logout** - Handles expired tokens gracefully

### Demo Credentials
- **Admin**: admin@ewaste.com / admin123
- **User**: Register a new account

## 🎯 Current Implementation Status

### ✅ Milestone 1 Complete
- User authentication and registration
- Profile management
- Responsive navigation
- Dashboard layout
- Admin authentication

### 🚧 Coming in Milestone 2
- E-waste request submission form
- Image upload functionality
- Request tracking
- Status updates

### 🚧 Coming in Milestone 3
- Admin request management
- Pickup scheduling
- Email notifications
- Advanced admin features

## 🎨 Design System

### Colors
- **Primary**: Green theme (#22c55e)
- **Secondary**: Gray scale for text and backgrounds
- **Status Colors**: Success (green), warning (yellow), error (red)

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Components
- **Buttons**: Primary and secondary variants
- **Forms**: Consistent input styling with icons
- **Cards**: Clean card components with shadows
- **Animations**: Smooth transitions and hover effects

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🔧 Configuration

### API Configuration
Update the base URL in `src/context/AuthContext.jsx`:
```javascript
axios.defaults.baseURL = 'http://localhost:8080/api';
```

### Environment Variables
Create a `.env` file for environment-specific settings:
```env
VITE_API_URL=http://localhost:8080/api
```

## 🚀 Deployment

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Deploy the `dist` folder** to your hosting service

## 📄 Project Structure

```
Frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── common/
│   │   └── layout/
│   ├── context/
│   ├── pages/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── package.json
├── tailwind.config.js
└── vite.config.js
```

## 🤝 Contributing

1. Follow the existing code style
2. Use meaningful component and variable names
3. Add proper error handling
4. Test responsive design on multiple devices
5. Update documentation for new features

## 📞 Support

For questions or issues, please contact the development team or create an issue in the project repository.