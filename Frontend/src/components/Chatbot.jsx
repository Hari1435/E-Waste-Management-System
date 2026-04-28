import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, Bot, User, Minimize2, Maximize2, Sparkles, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const messagesEndRef = useRef(null);
  const { user, isAuthenticated, isAdmin, isPickupPerson } = useAuth();
  const navigate = useNavigate();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const handleOpenChatbot = () => {
      openChat();
    };

    window.addEventListener('openChatbot', handleOpenChatbot);
    return () => window.removeEventListener('openChatbot', handleOpenChatbot);
  }, []);

  const startChatSession = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // Determine user context for personalized chatbot experience
      let userContext = 'VISITOR'; // Default for non-authenticated users
      if (isAuthenticated) {
        if (isAdmin) {
          userContext = 'ADMIN';
        } else if (isPickupPerson) {
          userContext = 'PICKUP_PERSON';
        } else {
          userContext = 'USER';
        }
      }

      const response = await fetch('http://localhost:8080/api/chatbot/session/start', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          userContext: userContext,
          userInfo: user ? {
            name: user.firstName,
            role: user.role
          } : null
        })
      });

      if (response.ok) {
        const data = await response.json();
        setSessionId(data.sessionId);
        setMessages([{
          id: Date.now(),
          message: data.initialMessage.message,
          senderType: 'BOT',
          timestamp: new Date(data.initialMessage.timestamp),
          messageType: data.initialMessage.messageType
        }]);
        setSuggestions(data.initialMessage.suggestions || []);
      } else {
        // Fallback to local initial message if backend fails
        setFallbackInitialMessage();
      }
    } catch (error) {
      console.error('Error starting chat session:', error);
      // Fallback to local initial message on network error
      setFallbackInitialMessage();
    }
  };

  const setFallbackInitialMessage = () => {
    let initialMessage = '';
    let fallbackSuggestions = [];

    if (!isAuthenticated) {
      // Visitor/New User Experience - Enhanced
      initialMessage = `👋 **Welcome to EcoWaste Management Portal!**\n\nI'm here to help you get started with our e-waste recycling platform.\n\n**New here?** I can guide you through:\n• 📝 How to create an account\n• 🚚 How to request e-waste pickup\n• 📱 What devices we accept\n• 💰 Our free services\n• 🔒 Data security & privacy\n• 📞 Contact information\n\n**Ready to make a difference?** Let's get started!`;
      fallbackSuggestions = [
        'How do I sign up?',
        'How to request pickup?',
        'What devices do you accept?',
        'Is the service free?',
        'How does pickup work?'
      ];
    } else if (isPickupPerson) {
      // Pickup Person Experience
      initialMessage = `🚚 **Hello ${user.firstName}!**\n\nI'm your Pickup Assistant, ready to help with:\n\n• **Route Management**: View and manage your pickup routes\n• **Request Updates**: Update pickup status and completion\n• **Schedule Queries**: Check your pickup schedule\n• **Reporting Issues**: Report problems or delays\n• **Best Practices**: Tips for efficient pickups\n\nHow can I assist you today?`;
      fallbackSuggestions = [
        'Show my pickup schedule',
        'How to update pickup status?',
        'Report a pickup issue',
        'View pickup guidelines',
        'Contact support'
      ];
    } else if (isAdmin) {
      // Admin Experience
      initialMessage = `⚙️ **Welcome Admin ${user.firstName}!**\n\nI'm here to help with administrative tasks:\n\n• **System Management**: User and request management\n• **Reports & Analytics**: Generate comprehensive reports\n• **Pickup Personnel**: Manage pickup person assignments\n• **System Monitoring**: Check system status and metrics\n• **Configuration**: Help with system settings\n\nWhat do you need assistance with?`;
      fallbackSuggestions = [
        'Generate reports',
        'Manage users',
        'Assign pickup personnel',
        'View system metrics',
        'Export data'
      ];
    } else {
      // Regular User Experience
      initialMessage = `🌱 **Hello ${user.firstName}!**\n\nI'm your E-Waste Assistant, here to help you with:\n\n• **New Requests**: Submit e-waste pickup requests\n• **Track Requests**: Check status of your submissions\n• **Device Information**: Learn about accepted devices\n• **Pickup Process**: Understand how pickup works\n• **Account Management**: Update your profile\n\nHow can I help you today?`;
      fallbackSuggestions = [
        'Create new pickup request',
        'Check my request status',
        'What devices are accepted?',
        'Update my profile',
        'Pickup guidelines'
      ];
    }

    setMessages([{
      id: Date.now(),
      message: initialMessage,
      senderType: 'BOT',
      timestamp: new Date(),
      messageType: 'WELCOME'
    }]);
    setSuggestions(fallbackSuggestions);
  };

  const sendMessage = async (message) => {
    if (!message.trim() || isLoading) return;

    const userMessage = {
      id: Date.now(),
      message: message.trim(),
      senderType: 'USER',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);
    setSuggestions([]);

    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch('http://localhost:8080/api/chatbot/message', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          sessionId: sessionId,
          message: message.trim()
        })
      });

      if (response.ok) {
        const data = await response.json();
        const botMessage = {
          id: Date.now() + 1,
          message: data.message,
          senderType: 'BOT',
          timestamp: new Date(data.timestamp),
          messageType: data.messageType,
          additionalData: data.additionalData
        };

        setMessages(prev => [...prev, botMessage]);
        setSuggestions(data.suggestions || []);
      } else {
        // Fallback to local responses if backend fails
        handleLocalResponse(message.trim());
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Fallback to local responses on network error
      handleLocalResponse(message.trim());
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocalResponse = (userMessage) => {
    let botResponse = '';
    let newSuggestions = [];
    let messageType = 'GENERAL';

    const lowerMessage = userMessage.toLowerCase();

    if (!isAuthenticated) {
      // Enhanced visitor responses with more comprehensive coverage
      if (lowerMessage.includes('sign up') || lowerMessage.includes('register') || lowerMessage.includes('create account') || lowerMessage.includes('how do i sign up')) {
        botResponse = `📝 **Creating Your Account**\n\n**Step 1**: Click the "Sign Up" button in the top navigation\n**Step 2**: Fill in your details (name, email, phone)\n**Step 3**: Verify your email address\n**Step 4**: Complete your profile\n\n**Benefits of signing up:**\n• Free e-waste pickup service\n• Track your requests\n• Secure data wiping\n• Environmental impact tracking\n\n**Ready to get started?** It takes just 2 minutes!`;
        messageType = 'FORM_ASSISTANCE';
        newSuggestions = ['How to request pickup?', 'What devices are accepted?', 'Is the service free?'];
      } else if (lowerMessage.includes('login') || lowerMessage.includes('sign in') || lowerMessage.includes('log in')) {
        botResponse = `🔐 **Logging In**\n\n**Step 1**: Click "Login" in the top navigation\n**Step 2**: Enter your registered email\n**Step 3**: Enter your password\n**Step 4**: Click "Sign In"\n\n**Forgot password?** Use the "Forgot Password" link on the login page.\n\n**Don't have an account yet?** Sign up first to access our services!`;
        newSuggestions = ['How do I sign up?', 'Reset my password', 'Contact support'];
      } else if (lowerMessage.includes('pickup') || lowerMessage.includes('request') || lowerMessage.includes('how to request') || lowerMessage.includes('how does pickup work')) {
        botResponse = `🚚 **How E-Waste Pickup Works**\n\n**Step 1**: Sign up for a free account\n**Step 2**: Submit a pickup request with device details\n**Step 3**: Choose your preferred pickup date & time\n**Step 4**: Our certified team collects your e-waste\n**Step 5**: Receive confirmation of proper disposal\n\n**✨ It's completely FREE!** We handle everything safely and securely.`;
        newSuggestions = ['How do I sign up?', 'What devices are accepted?', 'Is data wiping secure?'];
      } else if (lowerMessage.includes('device') || lowerMessage.includes('accept') || lowerMessage.includes('what devices') || lowerMessage.includes('what do you accept')) {
        botResponse = `📱 **Accepted E-Waste Devices**\n\n✅ **Mobile Phones & Tablets**\n✅ **Laptops & Computers**\n✅ **TVs & Monitors**\n✅ **Printers & Scanners**\n✅ **Gaming Consoles**\n✅ **Small Appliances**\n✅ **Cables & Chargers**\n✅ **Audio Equipment**\n\n**Condition**: Working or non-working devices accepted!\n**Data**: Professional data wiping service included.`;
        newSuggestions = ['How to request pickup?', 'Is data wiping secure?', 'How do I sign up?'];
      } else if (lowerMessage.includes('free') || lowerMessage.includes('cost') || lowerMessage.includes('price') || lowerMessage.includes('charge') || lowerMessage.includes('is the service free')) {
        botResponse = `💰 **Our Service is Completely FREE!**\n\n✅ **No pickup charges**\n✅ **No disposal fees**\n✅ **No hidden costs**\n✅ **Free data wiping service**\n✅ **Free environmental certificates**\n\n**Why free?** We're committed to making e-waste disposal accessible to everyone. Our mission is environmental protection, not profit!`;
        newSuggestions = ['How do I sign up?', 'What devices are accepted?', 'How does pickup work?'];
      } else if (lowerMessage.includes('data') || lowerMessage.includes('secure') || lowerMessage.includes('privacy') || lowerMessage.includes('personal information') || lowerMessage.includes('data wiping')) {
        botResponse = `🔒 **Data Security & Privacy**\n\n**We take your data seriously:**\n• Professional data wiping services\n• Certified data destruction methods\n• Certificate of data destruction provided\n• GDPR compliant processes\n• Secure chain of custody\n\n**Before pickup**: We recommend backing up important data and performing a factory reset if possible.`;
        newSuggestions = ['How to request pickup?', 'What devices are accepted?', 'How do I sign up?'];
      } else if (lowerMessage.includes('contact') || lowerMessage.includes('support') || lowerMessage.includes('help') || lowerMessage.includes('phone') || lowerMessage.includes('email')) {
        botResponse = `📞 **Contact & Support**\n\n**Email**: support@ecowasteportal.com\n**Phone**: +1 (555) 123-4567\n**Hours**: Monday - Friday, 9 AM - 6 PM\n\n**For immediate help**: Use this chatbot for quick answers!\n**For account issues**: Email us with your details\n**For pickup questions**: Call during business hours\n\n**Response time**: Usually within 24 hours`;
        newSuggestions = ['How do I sign up?', 'How to request pickup?', 'What devices are accepted?'];
      } else if (lowerMessage.includes('environment') || lowerMessage.includes('impact') || lowerMessage.includes('recycling') || lowerMessage.includes('sustainability')) {
        botResponse = `🌍 **Environmental Impact**\n\n**Why e-waste recycling matters:**\n• Prevents toxic materials from landfills\n• Recovers valuable metals and materials\n• Reduces need for new mining\n• Protects groundwater and soil\n\n**Your impact**: Every device you recycle helps create a cleaner, greener future!\n\n**Get started today** and make a difference!`;
        newSuggestions = ['How do I sign up?', 'What devices are accepted?', 'How to request pickup?'];
      } else {
        botResponse = `🤔 I'd love to help you with that! As a visitor, I can assist you with:\n\n• 📝 **Getting Started**: How to sign up and create your account\n• 🚚 **Understanding Services**: What we do and how it works\n• 📱 **Device Information**: What e-waste we accept\n• 💰 **Pricing**: Our completely free services\n• 🔒 **Security**: Data protection and privacy\n• 📞 **Contact**: How to reach our support team\n\nWhat would you like to know more about?`;
        newSuggestions = ['How do I sign up?', 'How to request pickup?', 'What devices are accepted?', 'Is the service free?'];
      }
    } else if (isPickupPerson) {
      // Pickup person responses
      if (lowerMessage.includes('schedule') || lowerMessage.includes('route')) {
        botResponse = `📅 **Your Pickup Schedule**\n\nTo view your current schedule:\n• Go to "My Pickups" in the navigation\n• Check today's assigned routes\n• View pickup details and addresses\n• Update status as you complete pickups\n\n**Need help with a specific pickup?** Let me know!`;
        newSuggestions = ['Update pickup status', 'Report issue', 'Contact support'];
      } else if (lowerMessage.includes('update') || lowerMessage.includes('status')) {
        botResponse = `✅ **Updating Pickup Status**\n\n**During Pickup**:\n1. Mark as "In Progress" when you arrive\n2. Take photos if required\n3. Mark as "Completed" when finished\n4. Add any notes about the pickup\n\n**Having Issues?** Mark as "Issue" and describe the problem.`;
        newSuggestions = ['Report a pickup issue', 'View guidelines', 'Contact support'];
      } else {
        botResponse = `🚚 **Pickup Assistant Ready!**\n\nI can help you with:\n• **Schedule Management**: View your daily routes\n• **Status Updates**: Update pickup progress\n• **Issue Reporting**: Report problems or delays\n• **Guidelines**: Best practices for pickups\n\nWhat do you need help with?`;
        newSuggestions = ['Show my schedule', 'Update pickup status', 'Report issue'];
      }
    } else if (isAdmin) {
      // Admin responses
      if (lowerMessage.includes('report') || lowerMessage.includes('analytics')) {
        botResponse = `📊 **Reports & Analytics**\n\nAccess comprehensive reports:\n• Go to "Reports & Analytics" in navigation\n• Choose report period (Weekly/Monthly/Yearly)\n• Generate PDF reports with full details\n• View real-time analytics and metrics\n\n**Need specific data?** I can guide you to the right report section.`;
        newSuggestions = ['Manage users', 'Assign pickup personnel', 'View metrics'];
      } else if (lowerMessage.includes('user') || lowerMessage.includes('manage')) {
        botResponse = `👥 **User Management**\n\nManage system users:\n• Go to "Users" in the navigation\n• View all registered users\n• Block/unblock user accounts\n• Filter by role (User/Admin/Pickup Person)\n• Search by name or email\n\n**Need to add pickup personnel?** Use the Pickup Person Management section.`;
        newSuggestions = ['Generate reports', 'Assign pickup personnel', 'System metrics'];
      } else {
        botResponse = `⚙️ **Admin Assistant Ready!**\n\nI can help you with:\n• **System Management**: Users, requests, assignments\n• **Reports**: Generate comprehensive analytics\n• **Monitoring**: System metrics and performance\n• **Configuration**: Settings and preferences\n\nWhat administrative task do you need help with?`;
        newSuggestions = ['Generate reports', 'Manage users', 'View system metrics'];
      }
    } else {
      // Regular user responses
      if (lowerMessage.includes('request') || lowerMessage.includes('pickup') || lowerMessage.includes('create')) {
        botResponse = `📝 **Create New Pickup Request**\n\n**Step 1**: Go to "Request Pickup" in navigation\n**Step 2**: Fill in device details (type, brand, condition)\n**Step 3**: Add pickup address and preferred date\n**Step 4**: Upload device photos (optional)\n**Step 5**: Submit your request\n\n**We'll contact you to confirm pickup!**`;
        messageType = 'FORM_ASSISTANCE';
        newSuggestions = ['Check request status', 'What devices accepted?', 'Update profile'];
      } else if (lowerMessage.includes('status') || lowerMessage.includes('track') || lowerMessage.includes('check')) {
        botResponse = `📋 **Track Your Requests**\n\nTo check your request status:\n• Go to "My Requests" in navigation\n• View all your submitted requests\n• Check current status (Pending/Approved/Scheduled/Completed)\n• See pickup dates and assigned personnel\n\n**Status unclear?** Contact support for updates.`;
        newSuggestions = ['Create new request', 'Update profile', 'Pickup guidelines'];
      } else {
        botResponse = `🌱 **E-Waste Assistant Ready!**\n\nI can help you with:\n• **New Requests**: Submit pickup requests\n• **Tracking**: Check your request status\n• **Information**: Device types and process\n• **Account**: Profile and settings\n\nWhat would you like to do?`;
        newSuggestions = ['Create pickup request', 'Check request status', 'Device information'];
      }
    }

    // Add bot response to messages
    const botMessage = {
      id: Date.now() + 1,
      message: botResponse,
      senderType: 'BOT',
      timestamp: new Date(),
      messageType: messageType,
      additionalData: messageType === 'FORM_ASSISTANCE' ? {
        formUrl: !isAuthenticated ? '/register' : '/request-pickup'
      } : null
    };

    setMessages(prev => [...prev, botMessage]);
    setSuggestions(newSuggestions);
  };

  const handleSuggestionClick = (suggestion) => {
    sendMessage(suggestion);
  };

  const handleNavigation = (url) => {
    // Close the chatbot first
    setIsOpen(false);
    setIsMinimized(false);
    
    // Navigate to the URL in the same window
    navigate(url);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputMessage);
  };

  const openChat = () => {
    setIsOpen(true);
    if (!sessionId) {
      startChatSession();
    }
  };

  const closeChat = () => {
    setIsOpen(false);
    setIsMinimized(false);
  };

  const toggleMinimize = () => {
    setIsMinimized(!isMinimized);
  };

  const formatMessage = (message) => {
    // Convert markdown-style formatting to JSX
    const parts = message.split(/(\*\*.*?\*\*|\n)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={index}>{part.slice(2, -2)}</strong>;
      } else if (part === '\n') {
        return <br key={index} />;
      }
      return part;
    });
  };

  const getMessageTypeIcon = (messageType) => {
    switch (messageType) {
      case 'FAQ':
        return '❓';
      case 'STATUS_UPDATE':
        return '📊';
      case 'FORM_ASSISTANCE':
        return '📝';
      case 'NAVIGATION_HELP':
        return '🧭';
      default:
        return '';
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={openChat}
        className="fixed bottom-6 right-6 bg-gradient-to-r from-primary-600 to-blue-600 hover:from-primary-700 hover:to-blue-700 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:scale-110 z-50 group"
        aria-label="Open chat"
      >
        <div className="relative">
          <Bot className="h-6 w-6" />
          <Sparkles className="h-3 w-3 absolute -top-1 -right-1 text-yellow-300 animate-pulse" />
        </div>
      </button>
    );
  }

  return (
    <div className={`fixed bottom-6 right-6 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 transition-all duration-300 ${
      isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-primary-600 to-blue-600 text-white rounded-t-lg">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Bot className="h-5 w-5" />
            <Sparkles className="h-2 w-2 absolute -top-0.5 -right-0.5 text-yellow-300 animate-pulse" />
          </div>
          <span className="font-medium">
            {!isAuthenticated ? 'EcoWaste Guide' : 
             isPickupPerson ? 'Pickup Assistant' : 
             isAdmin ? 'Admin Assistant' : 
             'E-Waste Assistant'}
          </span>
          {user && (
            <span className="text-xs bg-white/20 px-2 py-1 rounded">
              {user.firstName}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={toggleMinimize}
            className="hover:bg-primary-700 p-1 rounded"
          >
            {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
          </button>
          <button
            onClick={closeChat}
            className="hover:bg-primary-700 p-1 rounded"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 h-96 bg-gray-50">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Bot className="h-12 w-12 mx-auto mb-2 text-gray-400" />
                  <p>Starting conversation...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.senderType === 'USER' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        message.senderType === 'USER'
                          ? 'bg-primary-600 text-white'
                          : 'bg-white text-gray-800 border border-gray-200'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {message.senderType === 'BOT' && (
                          <div className="flex-shrink-0">
                            <Bot className="h-4 w-4 mt-1 text-primary-600" />
                            {getMessageTypeIcon(message.messageType) && (
                              <span className="text-xs ml-1">
                                {getMessageTypeIcon(message.messageType)}
                              </span>
                            )}
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="text-sm whitespace-pre-wrap">
                            {formatMessage(message.message)}
                          </p>
                          {message.additionalData && message.messageType === 'FORM_ASSISTANCE' && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <button
                                onClick={() => handleNavigation(message.additionalData.formUrl)}
                                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                              >
                                📝 Go to Request Form
                              </button>
                            </div>
                          )}
                          {message.additionalData && message.messageType === 'NAVIGATION_HELP' && (
                            <div className="mt-3 grid grid-cols-2 gap-2">
                              {message.additionalData.routes?.slice(0, 4).map((route, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleNavigation(route.url)}
                                  className="inline-flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-md text-xs font-medium transition-colors"
                                >
                                  <span>{route.icon}</span>
                                  <span>{route.name}</span>
                                </button>
                              ))}
                            </div>
                          )}
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        {message.senderType === 'USER' && (
                          <User className="h-4 w-4 mt-1 flex-shrink-0" />
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white text-gray-800 border border-gray-200 px-4 py-2 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Bot className="h-4 w-4 text-primary-600" />
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Suggestions */}
          {suggestions.length > 0 && (
            <div className="px-4 py-2 bg-gray-100 border-t">
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs bg-white hover:bg-gray-50 text-gray-700 px-3 py-1 rounded-full border border-gray-200 transition-colors"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t bg-white rounded-b-lg">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !inputMessage.trim()}
                className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-300 text-white p-2 rounded-lg transition-colors"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default Chatbot;
