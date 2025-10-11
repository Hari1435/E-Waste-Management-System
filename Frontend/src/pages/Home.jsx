import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Lottie from 'lottie-react';
import recyclingAnimation from '../Animations/Recycling Center.json';
import chartAnimation from '../Animations/3D Chart Animation.json';
import { 
  Recycle, 
  Shield, 
  Clock, 
  Users, 
  ArrowRight,
  CheckCircle,
  Smartphone,
  Laptop,
  Monitor,
  Zap,
  Globe,
  Award,
  Star,
  Leaf,
  TrendingUp,
  BarChart3,
  Calendar
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();
  const [animateChart, setAnimateChart] = useState(false);

  useEffect(() => {
    // Trigger chart animation when component mounts
    const timer = setTimeout(() => {
      setAnimateChart(true);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const features = [
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Schedule your e-waste pickup in under 2 minutes',
      color: 'bg-primary-800'
    },
    {
      icon: Shield,
      title: 'Secure & Certified',
      description: 'ISO certified disposal with data security guarantee',
      color: 'bg-secondary-700'
    },
    {
      icon: Globe,
      title: 'Eco-Friendly',
      description: '95% recycling rate with zero landfill waste',
      color: 'bg-primary-700'
    }
  ];

  const stats = [
    { number: '15,847', label: 'Devices Recycled', icon: Recycle },
    { number: '2,543', label: 'Happy Customers', icon: Users },
    { number: '127', label: 'Pickup Locations', icon: Globe },
    { number: '98%', label: 'Satisfaction Rate', icon: Star }
  ];

  const deviceTypes = [
    { icon: Smartphone, name: 'Smartphones', count: '6,234' },
    { icon: Laptop, name: 'Laptops', count: '3,891' },
    { icon: Monitor, name: 'Monitors', count: '2,156' },
    { icon: Recycle, name: 'Others', count: '3,566' }
  ];

  const monthlyGrowth = [
    { month: 'Jan', devices: 1200, customers: 180 },
    { month: 'Feb', devices: 1450, customers: 220 },
    { month: 'Mar', devices: 1680, customers: 280 },
    { month: 'Apr', devices: 1920, customers: 340 },
    { month: 'May', devices: 2150, customers: 410 },
    { month: 'Jun', devices: 2380, customers: 480 }
  ];

  // Calculate the maximum value for proper scaling
  const maxDevices = Math.max(...monthlyGrowth.map(item => item.devices));

  const trendingStats = [
    { 
      icon: TrendingUp, 
      title: 'Monthly Growth', 
      value: '+23%', 
      description: 'Increase in recycling this month',
      color: 'text-green-600'
    },
    { 
      icon: BarChart3, 
      title: 'Peak Day', 
      value: '847', 
      description: 'Devices recycled in a single day',
      color: 'text-blue-600'
    },
    { 
      icon: Calendar, 
      title: 'This Week', 
      value: '1,234', 
      description: 'New devices processed',
      color: 'text-purple-600'
    }
  ];

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-900 via-primary-800 to-secondary-900 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          {/* Gradient Orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/20 to-secondary-400/20 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-gradient-to-r from-secondary-400/20 to-accent-400/20 rounded-full blur-3xl animate-pulse" style={{animationDelay: '1s'}}></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-accent-400/10 to-primary-400/10 rounded-full blur-2xl animate-pulse" style={{animationDelay: '2s'}}></div>
        </div>

        {/* Floating Particles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-white/20 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${3 + Math.random() * 2}s`
              }}
            ></div>
          ))}
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-screen py-8 lg:py-0">
            {/* Text Content */}
            <div className="animate-slide-up text-center lg:text-left px-4 sm:px-0 order-1 lg:order-1">
              <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded-full text-white text-xs sm:text-sm font-medium mb-6 sm:mb-8 shadow-lg">
                <Leaf className="h-3 w-3 sm:h-4 sm:w-4 mr-2 animate-pulse" />
                <span className="hidden sm:inline">🌟 Trusted by 2,500+ eco-conscious users</span>
                <span className="sm:hidden">🌟 2,500+ users trust us</span>
              </div>
              
              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black mb-6 text-white leading-tight">
                <span className="bg-gradient-to-r from-white via-green-100 to-white bg-clip-text text-transparent">
                  Smart E-Waste
                </span>
                <span className="block bg-gradient-to-r from-green-200 via-blue-200 to-green-200 bg-clip-text text-transparent">
                  Revolution ⚡
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl md:text-2xl lg:text-2xl mb-10 text-white/90 leading-relaxed px-4 sm:px-0 font-light">
                Transform your electronic waste into 
                <span className="font-bold bg-gradient-to-r from-green-300 to-blue-300 bg-clip-text text-transparent"> environmental impact</span>. 
                Schedule, track, and celebrate your contribution to a sustainable future.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center lg:justify-start items-center px-4 sm:px-0 mb-8 lg:mb-0">
                {isAuthenticated ? (
                  <Link
                    to="/request-pickup"
                    className="group relative bg-gradient-to-r from-white to-green-50 text-primary-800 hover:from-green-50 hover:to-white font-bold py-4 px-8 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 inline-flex items-center text-lg w-full sm:w-auto justify-center overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                    <span className="hidden sm:inline">Schedule Pickup Now</span>
                    <span className="sm:hidden">Schedule Pickup</span>
                    <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="group relative bg-gradient-to-r from-white to-green-50 text-primary-800 hover:from-green-50 hover:to-white font-bold py-4 px-8 rounded-xl shadow-2xl hover:shadow-3xl transition-all duration-300 inline-flex items-center text-lg w-full sm:w-auto justify-center overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                      <span className="hidden sm:inline">Get Started Free</span>
                      <span className="sm:hidden">Get Started</span>
                      <ArrowRight className="ml-3 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      to="/login"
                      className="group bg-white/10 backdrop-blur-md border-2 border-white/30 text-white hover:bg-white hover:text-primary-800 font-semibold py-4 px-8 rounded-xl transition-all duration-300 inline-flex items-center text-lg w-full sm:w-auto justify-center shadow-lg hover:shadow-2xl"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Lottie Animation */}
            <div className="animate-slide-up flex justify-center lg:justify-end order-2 lg:order-2">
              <div className="w-full max-w-sm sm:max-w-md lg:max-w-xl">
                <Lottie 
                  animationData={recyclingAnimation}
                  loop={true}
                  autoplay={true}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-white border-opacity-50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
              <Award className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Why Choose EcoWaste?
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
              Experience the 
              <span className="text-primary-700"> Future</span> of E-Waste
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-600 leading-relaxed max-w-2xl mx-auto">
              Revolutionary technology meets environmental responsibility. 
              Join the movement that's changing how we handle electronic waste.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.2}s`}}>
                <div className={`w-16 h-16 sm:w-20 sm:h-20 ${feature.color} rounded-lg flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-105 transition-transform duration-200 shadow-md`}>
                  <feature.icon className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl lg:text-2xl font-bold text-primary-900 mb-3 sm:mb-4">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-neutral-50 to-primary-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
              <Award className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Our Impact
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
              Making a Real 
              <span className="text-primary-700"> Difference</span>
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-600 max-w-2xl mx-auto px-4 sm:px-0">
              See how our community is transforming e-waste into environmental progress
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12 sm:mb-16">
            {stats.map((stat, index) => (
              <div key={index} className="text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 group">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-primary-600 to-primary-700 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform duration-200">
                    <stat.icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                  </div>
                  <div className="text-2xl sm:text-3xl lg:text-4xl font-black text-primary-900 mb-2">
                    {stat.number}
                  </div>
                  <div className="text-sm sm:text-base text-neutral-600 font-medium">
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trending & Growth Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-12 sm:mb-16">
            {/* Left Column - Content */}
            <div className="text-center lg:text-left">
              <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-green-100 rounded-full text-green-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
                <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Growth & Trends
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
                Our Growing 
                <span className="text-green-600"> Impact</span>
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-neutral-600 leading-relaxed">
                See how our community continues to expand and make a bigger environmental difference every month. 
                Our data-driven approach ensures maximum impact and transparency.
              </p>
            </div>

            {/* Right Column - 3D Chart Animation */}
            <div className="animate-slide-up flex justify-center lg:justify-end">
              <div className="w-full max-w-sm sm:max-w-md lg:max-w-lg">
                <Lottie 
                  animationData={chartAnimation}
                  loop={true}
                  autoplay={true}
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>

          {/* Trending Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-12 sm:mb-16">
            {trendingStats.map((stat, index) => (
              <div key={index} className="text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="bg-gradient-to-br from-white to-neutral-50 rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 group border border-neutral-100">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-neutral-100 to-neutral-200 rounded-xl flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-105 transition-transform duration-200">
                    <stat.icon className={`h-8 w-8 sm:h-10 sm:w-10 ${stat.color}`} />
                  </div>
                  <div className={`text-2xl sm:text-3xl lg:text-4xl font-black mb-2 ${stat.color}`}>
                    {stat.value}
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-neutral-800 mb-2">
                    {stat.title}
                  </div>
                  <div className="text-sm sm:text-base text-neutral-600">
                    {stat.description}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Monthly Growth Chart */}
          <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-3xl p-8 sm:p-12">
            <div className="text-center mb-8 sm:mb-12">
              <h3 className="text-xl sm:text-2xl lg:text-3xl font-black text-primary-900 mb-4">
                Monthly Progress
              </h3>
              <p className="text-sm sm:text-base text-neutral-600">
                Tracking our environmental impact over the past 6 months
              </p>
            </div>
            
            {/* Animated Bar Chart */}
            <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-48 sm:h-64 mb-6">
              {monthlyGrowth.map((data, index) => (
                <div key={index} className="flex flex-col items-center">
                  {/* Devices Bar */}
                  <div className="w-full mb-2 flex flex-col items-center">
                    <div 
                      className={`w-full bg-gradient-to-t from-primary-600 to-primary-400 rounded-t-lg hover:from-primary-700 hover:to-primary-500 transition-all duration-1000 transform origin-bottom ${
                        animateChart ? 'scale-y-100' : 'scale-y-0'
                      }`}
                      style={{ 
                        height: animateChart ? `${(data.devices / maxDevices) * 100}%` : '0%',
                        minHeight: animateChart ? '20px' : '0px',
                        transitionDelay: `${index * 200}ms`,
                        transformOrigin: 'bottom'
                      }}
                    ></div>
                    <div 
                      className={`text-xs sm:text-sm font-bold text-primary-700 mt-2 transition-all duration-500 ${
                        animateChart ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                      }`}
                      style={{
                        transitionDelay: `${index * 200 + 300}ms`
                      }}
                    >
                      {data.devices.toLocaleString()}
                    </div>
                  </div>
                  
                  {/* Month Label */}
                  <div className="text-xs sm:text-sm font-medium text-neutral-600 mt-2">
                    {data.month}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Chart Legend */}
            <div className="flex justify-center items-center space-x-6">
              <div className="flex items-center">
                <div className="w-4 h-4 bg-gradient-to-r from-primary-600 to-primary-400 rounded mr-2"></div>
                <span className="text-sm text-neutral-600">Devices Recycled</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Device Types Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
              We Handle 
              <span className="text-primary-700"> Everything</span>
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-600 max-w-2xl mx-auto px-4 sm:px-0">
              From smartphones to servers, we responsibly recycle all types of electronic devices
            </p>
          </div>

          {/* Device Types Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {deviceTypes.map((device, index) => (
              <div key={index} className="text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="bg-gradient-to-br from-white to-neutral-50 rounded-2xl p-6 sm:p-8 shadow-lg hover:shadow-xl transition-all duration-300 group border border-neutral-100">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br from-secondary-600 to-secondary-700 rounded-xl flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-105 transition-transform duration-200">
                    <device.icon className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
                  </div>
                  <div className="text-xl sm:text-2xl lg:text-3xl font-black text-secondary-900 mb-2">
                    {device.count}
                  </div>
                  <div className="text-sm sm:text-base text-neutral-600 font-medium">
                    {device.name}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-4 w-full bg-neutral-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-secondary-600 to-secondary-700 h-2 rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${Math.min(100, (parseInt(device.count.replace(',', '')) / 6234) * 100)}%`,
                        animationDelay: `${index * 0.2}s`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Additional Metrics */}
          <div className="mt-12 sm:mt-16 bg-gradient-to-r from-primary-900 to-secondary-900 rounded-3xl p-8 sm:p-12 text-white">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <div className="animate-slide-up">
                <div className="text-3xl sm:text-4xl font-black mb-2">2.3M kg</div>
                <div className="text-primary-200">CO₂ Emissions Saved</div>
              </div>
              <div className="animate-slide-up" style={{animationDelay: '0.1s'}}>
                <div className="text-3xl sm:text-4xl font-black mb-2">847</div>
                <div className="text-primary-200">Trees Equivalent Saved</div>
              </div>
              <div className="animate-slide-up" style={{animationDelay: '0.2s'}}>
                <div className="text-3xl sm:text-4xl font-black mb-2">95%</div>
                <div className="text-primary-200">Material Recovery Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-primary-900 relative overflow-hidden">
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-slide-up">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-6xl font-black text-white mb-4 sm:mb-6">
              Ready to Make a 
              <span className="block text-neutral-300">Difference?</span>
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-10 text-neutral-300 max-w-3xl mx-auto leading-relaxed px-4 sm:px-0">
              Join thousands of environmentally conscious users who are creating 
              a sustainable future, one device at a time.
            </p>
            {!isAuthenticated && (
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center px-4 sm:px-0">
                <Link
                  to="/register"
                  className="group bg-white text-primary-900 hover:bg-neutral-100 font-bold py-3 sm:py-4 px-8 sm:px-10 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center text-base sm:text-lg w-full sm:w-auto justify-center"
                >
                  <span className="hidden sm:inline">Start Your Journey</span>
                  <span className="sm:hidden">Get Started</span>
                  <ArrowRight className="ml-2 sm:ml-3 h-5 w-5 sm:h-6 sm:w-6 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  to="/login"
                  className="group bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-900 font-semibold py-3 sm:py-4 px-8 sm:px-10 rounded-lg transition-all duration-200 inline-flex items-center text-base sm:text-lg w-full sm:w-auto justify-center"
                >
                  <span className="hidden sm:inline">Already a Member?</span>
                  <span className="sm:hidden">Sign In</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;