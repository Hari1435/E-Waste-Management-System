import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Recycle, 
  Shield, 
  Users, 
  Globe, 
  Award, 
  Target,
  Heart,
  Leaf,
  CheckCircle,
  ArrowRight,
  Zap,
  Clock,
  Star
} from 'lucide-react';

const About = () => {
  const values = [
    {
      icon: Leaf,
      title: 'Environmental Responsibility',
      description: 'We are committed to reducing electronic waste and promoting sustainable practices for a greener future.',
      color: 'bg-primary-800'
    },
    {
      icon: Shield,
      title: 'Data Security',
      description: 'Your privacy matters. We ensure complete data destruction with certified security protocols.',
      color: 'bg-secondary-700'
    },
    {
      icon: Heart,
      title: 'Community Impact',
      description: 'Building stronger communities through responsible recycling and environmental education.',
      color: 'bg-primary-700'
    },
    {
      icon: Award,
      title: 'Excellence',
      description: 'Delivering exceptional service with industry-leading recycling rates and customer satisfaction.',
      color: 'bg-secondary-800'
    }
  ];

  const milestones = [
    { year: '2020', title: 'Company Founded', description: 'Started with a vision to revolutionize e-waste management' },
    { year: '2021', title: '10K Devices', description: 'Reached our first major milestone of recycling 10,000 devices' },
    { year: '2022', title: 'ISO Certification', description: 'Achieved ISO 14001 environmental management certification' },
    { year: '2023', title: '50K+ Devices', description: 'Expanded operations and recycled over 50,000 electronic devices' },
    { year: '2024', title: 'National Presence', description: 'Extended services nationwide with 100+ pickup locations' }
  ];

  const team = [
    {
      name: 'Sarah Johnson',
      role: 'CEO & Founder',
      description: 'Environmental engineer with 15+ years in sustainable technology',
      image: '👩‍💼'
    },
    {
      name: 'Michael Chen',
      role: 'CTO',
      description: 'Tech innovator focused on creating scalable recycling solutions',
      image: '👨‍💻'
    },
    {
      name: 'Emily Rodriguez',
      role: 'Head of Operations',
      description: 'Operations expert ensuring smooth and efficient service delivery',
      image: '👩‍🔧'
    },
    {
      name: 'David Kim',
      role: 'Sustainability Director',
      description: 'Environmental scientist driving our zero-waste initiatives',
      image: '👨‍🔬'
    }
  ];

  const achievements = [
    { icon: Recycle, number: '50K+', label: 'Devices Recycled' },
    { icon: Users, number: '2.5K+', label: 'Happy Customers' },
    { icon: Globe, number: '100+', label: 'Cities Served' },
    { icon: Star, number: '99.8%', label: 'Satisfaction Rate' }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 sm:py-16 lg:py-24 bg-gradient-to-br from-primary-800 via-primary-700 to-secondary-800 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-slide-up">
            <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-white bg-opacity-20 rounded-full text-white text-xs sm:text-sm font-medium mb-6 sm:mb-8 backdrop-blur-sm">
              <Leaf className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Our Story & Mission
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black mb-4 sm:mb-6 text-white leading-tight">
              About
              <span className="block text-accent-200">EcoWaste</span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-10 text-neutral-300 leading-relaxed max-w-4xl mx-auto px-4 sm:px-0">
              We're on a mission to create a sustainable future by transforming how the world handles electronic waste. 
              <span className="font-semibold text-white"> Every device recycled is a step towards a cleaner planet.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-sm font-semibold mb-6">
                <Target className="h-4 w-4 mr-2" />
                Our Purpose
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-primary-900 mb-6">
                Mission &
                <span className="text-primary-700"> Vision</span>
              </h2>
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-primary-800 mb-3">Our Mission</h3>
                  <p className="text-lg text-neutral-600 leading-relaxed">
                    To revolutionize electronic waste management through innovative technology, 
                    secure data destruction, and environmentally responsible recycling practices 
                    that benefit both our customers and the planet.
                  </p>
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-primary-800 mb-3">Our Vision</h3>
                  <p className="text-lg text-neutral-600 leading-relaxed">
                    A world where electronic waste is completely eliminated through circular economy 
                    principles, where every device is given a second life, and where technology 
                    serves as a force for environmental restoration.
                  </p>
                </div>
              </div>
            </div>

            <div className="animate-slide-up">
              <div className="bg-gradient-to-br from-primary-50 to-secondary-50 rounded-3xl p-8 border border-primary-200">
                <div className="grid grid-cols-2 gap-6">
                  {achievements.map((achievement, index) => (
                    <div key={index} className="text-center">
                      <div className="w-16 h-16 bg-primary-800 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <achievement.icon className="h-8 w-8 text-white" />
                      </div>
                      <div className="text-3xl font-black text-primary-900 mb-1">
                        {achievement.number}
                      </div>
                      <div className="text-sm text-neutral-600 font-medium">
                        {achievement.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-sm font-semibold mb-6">
              <Heart className="h-4 w-4 mr-2" />
              What Drives Us
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-primary-900 mb-6">
              Our Core
              <span className="text-primary-700"> Values</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              These principles guide every decision we make and every service we provide
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className={`w-20 h-20 ${value.color} rounded-lg flex items-center justify-center mx-auto mb-6 group-hover:scale-105 transition-transform duration-200 shadow-md`}>
                  <value.icon className="h-10 w-10 text-white" />
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-4">
                  {value.title}
                </h3>
                <p className="text-neutral-600 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-secondary-100 rounded-full text-secondary-800 text-sm font-semibold mb-6">
              <Clock className="h-4 w-4 mr-2" />
              Our Journey
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-primary-900 mb-6">
              Company
              <span className="text-secondary-700"> Timeline</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              From a small startup to a nationwide leader in sustainable e-waste management
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 w-1 h-full bg-primary-200"></div>
            
            {milestones.map((milestone, index) => (
              <div key={index} className={`relative flex items-center mb-12 ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                <div className={`w-full max-w-md ${index % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                  <div className="card animate-slide-up" style={{animationDelay: `${index * 0.2}s`}}>
                    <div className="text-3xl font-black text-primary-800 mb-2">
                      {milestone.year}
                    </div>
                    <h3 className="text-xl font-bold text-primary-900 mb-3">
                      {milestone.title}
                    </h3>
                    <p className="text-neutral-600">
                      {milestone.description}
                    </p>
                  </div>
                </div>
                
                <div className="absolute left-1/2 transform -translate-x-1/2 w-6 h-6 bg-primary-800 rounded-full border-4 border-white shadow-lg"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 bg-accent-100 rounded-full text-accent-800 text-sm font-semibold mb-6">
              <Users className="h-4 w-4 mr-2" />
              Meet the Team
            </div>
            <h2 className="text-4xl md:text-5xl font-black text-primary-900 mb-6">
              The People Behind
              <span className="text-accent-700"> EcoWaste</span>
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              Our passionate team of experts dedicated to creating a sustainable future
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className="text-6xl mb-6 group-hover:scale-105 transition-transform duration-200">
                  {member.image}
                </div>
                <h3 className="text-xl font-bold text-primary-900 mb-2">
                  {member.name}
                </h3>
                <div className="text-primary-700 font-semibold mb-4">
                  {member.role}
                </div>
                <p className="text-neutral-600 text-sm leading-relaxed">
                  {member.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-primary-900 to-secondary-900 relative overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-slide-up">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
              Join Our
              <span className="block text-accent-200">Mission</span>
            </h2>
            <p className="text-xl md:text-2xl mb-10 text-neutral-300 max-w-3xl mx-auto leading-relaxed">
              Be part of the solution. Start your sustainable e-waste journey today 
              and help us create a cleaner, greener future for generations to come.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link
                to="/register"
                className="group bg-white text-primary-900 hover:bg-neutral-100 font-bold py-4 px-10 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 inline-flex items-center text-lg"
              >
                Get Started Today
                <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/contact"
                className="group bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary-900 font-semibold py-4 px-10 rounded-lg transition-all duration-200 inline-flex items-center text-lg"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;