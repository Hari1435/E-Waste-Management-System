import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Lottie from 'lottie-react';
import recyclingAnimation from '../Animations/Recycling Center.json';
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
  Leaf
} from 'lucide-react';

const Home = () => {
  const { isAuthenticated } = useAuth();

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
    { number: '50K+', label: 'Devices Recycled', icon: Recycle },
    { number: '2.5K+', label: 'Happy Customers', icon: Users },
    { number: '100+', label: 'Pickup Locations', icon: Globe },
    { number: '99.8%', label: 'Satisfaction Rate', icon: Star }
  ];

  const deviceTypes = [
    { icon: Smartphone, name: 'Smartphones', count: '15K+' },
    { icon: Laptop, name: 'Laptops', count: '12K+' },
    { icon: Monitor, name: 'Monitors', count: '8K+' },
    { icon: Recycle, name: 'Others', count: '15K+' }
  ];

  return (
    <div className="min-h-screen overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center bg-primary-800 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-screen py-8 lg:py-0">
            {/* Left Column - Text Content */}
            <div className="animate-slide-up text-center lg:text-left px-4 sm:px-0">
              <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-white bg-opacity-20 rounded-full text-white text-xs sm:text-sm font-medium mb-6 sm:mb-8 backdrop-blur-sm">
                <Leaf className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                <span className="hidden sm:inline">Trusted by 2,500+ eco-conscious users</span>
                <span className="sm:hidden">2,500+ users trust us</span>
              </div>
              
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black mb-4 sm:mb-6 text-white leading-tight">
                Smart E-Waste
                <span className="block text-neutral-200">
                  Revolution
                </span>
              </h1>
              
              <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-10 text-neutral-300 leading-relaxed px-4 sm:px-0">
                Transform your electronic waste into environmental impact. 
                <span className="font-semibold text-white"> Schedule, track, and celebrate</span> 
                your contribution to a sustainable future.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center lg:justify-start items-center px-4 sm:px-0">
                {isAuthenticated ? (
                  <Link
                    to="/request-pickup"
                    className="group bg-white text-primary-800 hover:bg-neutral-100 font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center text-base sm:text-lg w-full sm:w-auto justify-center"
                  >
                    <span className="hidden sm:inline">Schedule Pickup Now</span>
                    <span className="sm:hidden">Schedule Pickup</span>
                    <ArrowRight className="ml-2 sm:ml-3 h-5 w-5 sm:h-6 sm:w-6 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="group bg-white text-primary-800 hover:bg-neutral-100 font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center text-base sm:text-lg w-full sm:w-auto justify-center"
                    >
                      <span className="hidden sm:inline">Get Started Free</span>
                      <span className="sm:hidden">Get Started</span>
                      <ArrowRight className="ml-2 sm:ml-3 h-5 w-5 sm:h-6 sm:w-6 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      to="/login"
                      className="group bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-800 font-semibold py-3 sm:py-4 px-6 sm:px-8 rounded-lg transition-all duration-200 inline-flex items-center text-base sm:text-lg w-full sm:w-auto justify-center"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* Right Column - Lottie Animation */}
            <div className="animate-slide-up flex justify-center lg:justify-end order-first lg:order-last">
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-12 sm:mb-16 lg:mb-20">
            {/* Left Column - Content */}
            <div className="animate-slide-up text-center lg:text-left">
              <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
                <Award className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Why Choose EcoWaste?
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
                Experience the 
                <span className="text-primary-700"> Future</span> of E-Waste
              </h2>
              <p className="text-base sm:text-lg lg:text-xl text-neutral-600 leading-relaxed">
                Revolutionary technology meets environmental responsibility. 
                Join the movement that's changing how we handle electronic waste.
              </p>
            </div>

            {/* Right Column - Animation */}
            <div className="animate-slide-up flex justify-center order-first lg:order-last">
              <div className="w-full max-w-xs sm:max-w-sm lg:max-w-md">
                <Lottie 
                  animationData={recyclingAnimation}
                  loop={true}
                  autoplay={true}
                  className="w-full h-auto opacity-80"
                />
              </div>
            </div>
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

      {/* Stats Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-secondary-800 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white mb-4 sm:mb-6">
              Making Real Impact
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-300 max-w-2xl mx-auto px-4 sm:px-0">
              Numbers that showcase our commitment to environmental sustainability
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center group animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-105 transition-transform duration-200">
                  <stat.icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <div className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-black text-white mb-1 sm:mb-2">
                  {stat.number}
                </div>
                <div className="text-xs sm:text-sm lg:text-base text-neutral-300 font-semibold">
                  {stat.label}
                </div>
              </div>
            ))}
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

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {deviceTypes.map((device, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-primary-800 rounded-lg flex items-center justify-center mx-auto mb-3 sm:mb-4 group-hover:scale-105 transition-transform duration-200 shadow-md">
                  <device.icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <h3 className="text-sm sm:text-base lg:text-lg font-bold text-primary-900 mb-2">
                  {device.name}
                </h3>
                <p className="text-lg sm:text-xl lg:text-2xl font-black text-primary-700">
                  {device.count}
                </p>
                <p className="text-xs sm:text-sm text-neutral-500">recycled</p>
              </div>
            ))}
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