import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { 
  Mail, 
  Phone, 
  MapPin, 
  Clock, 
  Send,
  MessageCircle,
  User,
  Building,
  Globe,
  Shield,
  CheckCircle,
  ArrowRight,
  Headphones,
  Calendar,
  Zap
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Contact form submitted:', data);
      setSubmitted(true);
      reset();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: Phone,
      title: 'Phone Support',
      details: '+1 (555) 123-4567',
      description: 'Mon-Fri, 9AM-6PM EST',
      color: 'bg-primary-800'
    },
    {
      icon: Mail,
      title: 'Email Support',
      details: 'support@ecowaste.com',
      description: 'We respond within 24 hours',
      color: 'bg-secondary-700'
    },
    {
      icon: MapPin,
      title: 'Headquarters',
      details: '123 Green Street, Eco City, EC 12345',
      description: 'Visit us during business hours',
      color: 'bg-primary-700'
    },
    {
      icon: Clock,
      title: 'Business Hours',
      details: 'Mon-Fri: 9AM-6PM',
      description: 'Weekend: 10AM-4PM',
      color: 'bg-secondary-800'
    }
  ];

  const supportOptions = [
    {
      icon: Headphones,
      title: 'Live Chat',
      description: 'Get instant help from our support team',
      action: 'Start Chat',
      color: 'bg-primary-600'
    },
    {
      icon: Calendar,
      title: 'Schedule Call',
      description: 'Book a consultation with our experts',
      action: 'Book Now',
      color: 'bg-secondary-600'
    },
    {
      icon: MessageCircle,
      title: 'Help Center',
      description: 'Browse our comprehensive FAQ section',
      action: 'Visit FAQ',
      color: 'bg-accent-600'
    }
  ];

  const offices = [
    {
      city: 'New York',
      address: '123 Green Street, NY 10001',
      phone: '+1 (555) 123-4567',
      email: 'ny@ecowaste.com'
    },
    {
      city: 'Los Angeles',
      address: '456 Eco Avenue, LA 90210',
      phone: '+1 (555) 234-5678',
      email: 'la@ecowaste.com'
    },
    {
      city: 'Chicago',
      address: '789 Recycle Road, Chicago 60601',
      phone: '+1 (555) 345-6789',
      email: 'chicago@ecowaste.com'
    }
  ];

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
        <div className="max-w-md mx-auto text-center p-8">
          <div className="w-20 h-20 bg-primary-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-primary-900 mb-4">
            Message Sent Successfully!
          </h2>
          <p className="text-lg text-neutral-600 mb-8">
            Thank you for contacting us. We'll get back to you within 24 hours.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="btn-primary"
          >
            Send Another Message
          </button>
        </div>
      </div>
    );
  }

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
              <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Get in Touch
            </div>
            
            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black mb-4 sm:mb-6 text-white leading-tight">
              Contact
              <span className="block text-accent-200">Us</span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-10 text-neutral-300 leading-relaxed max-w-4xl mx-auto px-4 sm:px-0">
              Have questions about our e-waste recycling services? 
              <span className="font-semibold text-white"> We're here to help you make a sustainable impact.</span>
            </p>
          </div>
        </div>
      </section>

      {/* Contact Info Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-primary-100 rounded-full text-primary-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
              <Phone className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
              Multiple Ways to Reach Us
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
              Get in
              <span className="text-primary-700"> Touch</span>
            </h2>
            <p className="text-base sm:text-lg lg:text-xl text-neutral-600 max-w-3xl mx-auto px-4 sm:px-0">
              Choose the most convenient way to contact our team
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12 sm:mb-16">
            {contactInfo.map((info, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className={`w-12 h-12 sm:w-16 sm:h-16 ${info.color} rounded-lg flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-105 transition-transform duration-200 shadow-md`}>
                  <info.icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-primary-900 mb-2 sm:mb-3">
                  {info.title}
                </h3>
                <p className="text-base sm:text-lg font-semibold text-primary-700 mb-1 sm:mb-2 break-words">
                  {info.details}
                </p>
                <p className="text-xs sm:text-sm text-neutral-600">
                  {info.description}
                </p>
              </div>
            ))}
          </div>

          {/* Support Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {supportOptions.map((option, index) => (
              <div key={index} className="group card text-center animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                <div className={`w-12 h-12 sm:w-16 sm:h-16 ${option.color} rounded-lg flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-105 transition-transform duration-200 shadow-md`}>
                  <option.icon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-primary-900 mb-2 sm:mb-3">
                  {option.title}
                </h3>
                <p className="text-sm sm:text-base text-neutral-600 mb-4 sm:mb-6">
                  {option.description}
                </p>
                <button className="btn-outline group-hover:btn-primary transition-all duration-200 text-sm sm:text-base">
                  {option.action}
                  <ArrowRight className="ml-2 h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form Section */}
      <section className="py-12 sm:py-16 lg:py-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-start">
            {/* Left Column - Form */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-secondary-100 rounded-full text-secondary-800 text-xs sm:text-sm font-semibold mb-4 sm:mb-6">
                <Send className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                Send us a Message
              </div>
              <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-primary-900 mb-4 sm:mb-6">
                Let's Start a
                <span className="text-secondary-700"> Conversation</span>
              </h2>
              <p className="text-base sm:text-lg text-neutral-600 mb-6 sm:mb-8">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 sm:space-y-6">
                {/* Name Field */}
                <div>
                  <label htmlFor="name" className="block text-sm sm:text-base font-medium text-neutral-700 mb-1 sm:mb-2">
                    Full Name *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-4 w-4 sm:h-5 sm:w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register('name', {
                        required: 'Name is required',
                        minLength: {
                          value: 2,
                          message: 'Name must be at least 2 characters'
                        }
                      })}
                      type="text"
                      className="input-field pl-9 sm:pl-10 text-sm sm:text-base h-11 sm:h-12"
                      placeholder="Enter your full name"
                    />
                  </div>
                  {errors.name && (
                    <p className="mt-1 text-xs sm:text-sm text-red-600">{errors.name.message}</p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                    Email Address *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^\S+@\S+$/i,
                          message: 'Invalid email address'
                        }
                      })}
                      type="email"
                      className="input-field pl-10"
                      placeholder="Enter your email address"
                    />
                  </div>
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                  )}
                </div>

                {/* Company Field */}
                <div>
                  <label htmlFor="company" className="block text-sm font-medium text-neutral-700 mb-2">
                    Company (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Building className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register('company')}
                      type="text"
                      className="input-field pl-10"
                      placeholder="Enter your company name"
                    />
                  </div>
                </div>

                {/* Subject Field */}
                <div>
                  <label htmlFor="subject" className="block text-sm font-medium text-neutral-700 mb-2">
                    Subject *
                  </label>
                  <select
                    {...register('subject', { required: 'Please select a subject' })}
                    className="input-field"
                  >
                    <option value="">Select a subject</option>
                    <option value="general">General Inquiry</option>
                    <option value="pickup">Schedule Pickup</option>
                    <option value="business">Business Partnership</option>
                    <option value="support">Technical Support</option>
                    <option value="feedback">Feedback</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.subject && (
                    <p className="mt-1 text-sm text-red-600">{errors.subject.message}</p>
                  )}
                </div>

                {/* Message Field */}
                <div>
                  <label htmlFor="message" className="block text-sm font-medium text-neutral-700 mb-2">
                    Message *
                  </label>
                  <textarea
                    {...register('message', {
                      required: 'Message is required',
                      minLength: {
                        value: 10,
                        message: 'Message must be at least 10 characters'
                      }
                    })}
                    rows={6}
                    className="input-field resize-none"
                    placeholder="Tell us how we can help you..."
                  />
                  {errors.message && (
                    <p className="mt-1 text-sm text-red-600">{errors.message.message}</p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed h-12 flex items-center justify-center"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <LoadingSpinner size="small" />
                      <span className="ml-2">Sending message...</span>
                    </div>
                  ) : (
                    'Send Message'
                  )}
                </button>
              </form>
            </div>

            {/* Right Column - Office Locations */}
            <div className="animate-slide-up">
              <div className="inline-flex items-center px-4 py-2 bg-accent-100 rounded-full text-accent-800 text-sm font-semibold mb-6">
                <Globe className="h-4 w-4 mr-2" />
                Our Locations
              </div>
              <h3 className="text-3xl font-bold text-primary-900 mb-8">
                Visit Our Offices
              </h3>

              <div className="space-y-6">
                {offices.map((office, index) => (
                  <div key={index} className="card animate-slide-up" style={{animationDelay: `${index * 0.1}s`}}>
                    <h4 className="text-xl font-bold text-primary-800 mb-3">
                      {office.city}
                    </h4>
                    <div className="space-y-2 text-neutral-600">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-3 text-primary-600" />
                        <span>{office.address}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-4 w-4 mr-3 text-primary-600" />
                        <span>{office.phone}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="h-4 w-4 mr-3 text-primary-600" />
                        <span>{office.email}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Security Notice */}
              <div className="mt-8 p-6 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg border border-primary-200">
                <div className="flex items-start">
                  <Shield className="h-6 w-6 text-primary-600 mr-3 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-primary-800 mb-2">
                      Your Privacy Matters
                    </h4>
                    <p className="text-sm text-neutral-600">
                      All information submitted through this form is encrypted and handled 
                      according to our privacy policy. We never share your data with third parties.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-24 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center px-4 py-2 bg-accent-100 rounded-full text-accent-800 text-sm font-semibold mb-6">
            <Zap className="h-4 w-4 mr-2" />
            Quick Answers
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-primary-900 mb-6">
            Frequently Asked
            <span className="text-accent-700"> Questions</span>
          </h2>
          <p className="text-xl text-neutral-600 mb-12">
            Can't find what you're looking for? Contact us directly and we'll be happy to help.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
            <div className="card">
              <h3 className="font-bold text-primary-800 mb-3">How quickly can you pick up my devices?</h3>
              <p className="text-neutral-600">We typically schedule pickups within 24-48 hours of your request, depending on your location.</p>
            </div>
            <div className="card">
              <h3 className="font-bold text-primary-800 mb-3">Is my data completely secure?</h3>
              <p className="text-neutral-600">Yes, we use certified data destruction methods and provide certificates of data destruction for all devices.</p>
            </div>
            <div className="card">
              <h3 className="font-bold text-primary-800 mb-3">Do you charge for pickup services?</h3>
              <p className="text-neutral-600">Pickup is free for most electronic devices. We may charge a small fee for certain items like CRT monitors.</p>
            </div>
            <div className="card">
              <h3 className="font-bold text-primary-800 mb-3">What types of devices do you accept?</h3>
              <p className="text-neutral-600">We accept all types of electronic devices including computers, phones, tablets, appliances, and more.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Contact;