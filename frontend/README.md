# E-Waste Manager Frontend

A React frontend application for the E-Waste Management system built with Vite, shadcn/ui, and Tailwind CSS.

## Features

- **Landing Page**: Welcome page with features overview
- **Authentication**: Login and signup pages with form validation
- **Dashboard**: Protected user dashboard
- **Responsive Design**: Mobile-friendly UI components
- **Modern UI**: Built with shadcn/ui components

## Tech Stack

- React 19
- Vite
- React Router DOM
- shadcn/ui components
- Tailwind CSS v4
- React Hook Form
- Zod validation
- Axios for API calls

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:5174`

## API Integration

The frontend connects to the Spring Boot backend running on `http://localhost:8080/api`.

### Available Endpoints:
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

## Project Structure

```
src/
├── components/
│   ├── ui/           # shadcn/ui components
│   └── ProtectedRoute.jsx
├── contexts/
│   └── AuthContext.jsx
├── pages/
│   ├── LandingPage.jsx
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   └── Dashboard.jsx
├── services/
│   └── api.js
└── App.jsx
```

## Usage

1. **Landing Page**: Visit the home page to learn about the platform
2. **Sign Up**: Create a new account with your details
3. **Login**: Sign in with your email/phone and password
4. **Dashboard**: Access your personalized dashboard after login

## Development

- The app uses React Context for state management
- Form validation is handled with React Hook Form and Zod
- API calls are made using Axios with interceptors for token management
- Protected routes require authentication to access