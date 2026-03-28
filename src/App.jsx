import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, ShoppingCart, Clock, MapPin, CreditCard } from 'lucide-react';
import ChatMessage from './components/ChatMessage';
import OrderSummary from './components/OrderSummary';
import { foodMenu } from './data/menu';
import { chatbotResponses } from './data/responses';
import app from './firebase.js';

function App() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [cart, setCart] = useState([]);
  const [orderStage, setOrderStage] = useState('greeting');
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    address: '',
    phone: ''
  });
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Initial greeting
    setTimeout(() => {
      addMessage('bot', chatbotResponses.greeting);
    }, 500);
  }, []);

  const addMessage = (sender, message) => {
    setMessages(prev => [...prev, { sender, message, timestamp: new Date() }]);
  };

  const processUserMessage = (userInput) => {
    const input = userInput.toLowerCase().trim();
    
    // Handle different order stages
    if (orderStage === 'greeting') {
      if (input.includes('menu') || input.includes('food') || input.includes('order')) {
        setOrderStage('ordering');
        addMessage('bot', chatbotResponses.showMenu);
        addMessage('bot', 'Here\'s our menu:\n\n' + 
          foodMenu.map(category => 
            `**${category.category}**\n` + 
            category.items.map(item => `• ${item.name} - $${item.price}`).join('\n')
          ).join('\n\n') + 
          '\n\nWhat would you like to order?');
      } else {
        addMessage('bot', chatbotResponses.help);
      }
    } else if (orderStage === 'ordering') {
      handleOrdering(input);
    } else if (orderStage === 'checkout') {
      handleCheckout(input);
    }
  };

  const handleOrdering = (input) => {
    // Check if user wants to see cart
    if (input.includes('cart') || input.includes('my order')) {
      if (cart.length === 0) {
        addMessage('bot', 'Your cart is empty. Would you like to order something?');
      } else {
        addMessage('bot', `Your current order:\n${cart.map(item => `• ${item.name} - $${item.price}`).join('\n')}\n\nTotal: $${getTotal()}\n\nWould you like to checkout or add more items?`);
      }
      return;
    }

    // Check if user wants to checkout
    if (input.includes('checkout') || input.includes('done') || input.includes('finish')) {
      if (cart.length === 0) {
        addMessage('bot', 'Your cart is empty. Please add some items first.');
      } else {
        setOrderStage('checkout');
        addMessage('bot', chatbotResponses.checkoutStart);
      }
      return;
    }

    // Add items to cart
    let itemFound = false;
    foodMenu.forEach(category => {
      category.items.forEach(item => {
        if (input.includes(item.name.toLowerCase())) {
          setCart(prev => [...prev, item]);
          addMessage('bot', `Added ${item.name} to your cart! Anything else?`);
          itemFound = true;
        }
      });
    });

    if (!itemFound) {
      addMessage('bot', 'I couldn\'t find that item. Please check the menu or type "cart" to see your current order.');
    }
  };

  const handleCheckout = (input) => {
    if (!customerInfo.name && (input.includes('name') || !customerInfo.name)) {
      const nameMatch = input.match(/(?:my name is|i am|i'm)\s+([a-zA-Z\s]+)/i);
      if (nameMatch) {
        setCustomerInfo(prev => ({ ...prev, name: nameMatch[1].trim() }));
        addMessage('bot', `Thanks ${nameMatch[1].trim()}! What's your delivery address?`);
      } else {
        addMessage('bot', 'What\'s your name?');
      }
      return;
    }

    if (!customerInfo.address) {
      setCustomerInfo(prev => ({ ...prev, address: input }));
      addMessage('bot', 'Great! What\'s your phone number?');
      return;
    }

    if (!customerInfo.phone) {
      const phoneMatch = input.match(/\d+/);
      if (phoneMatch) {
        setCustomerInfo(prev => ({ ...prev, phone: phoneMatch[0] }));
        completeOrder();
      } else {
        addMessage('bot', 'Please provide a valid phone number.');
      }
      return;
    }
  };

  const completeOrder = () => {
    const orderDetails = `
**Order Confirmed!** 🎉

**Items:** ${cart.map(item => item.name).join(', ')}
**Total:** $${getTotal()}
**Delivery Address:** ${customerInfo.address}
**Phone:** ${customerInfo.phone}

Estimated delivery time: 30-45 minutes
Payment will be collected upon delivery.

Thank you for your order! 🍕
    `;
    
    addMessage('bot', orderDetails);
    setOrderStage('complete');
  };

  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.price, 0).toFixed(2);
  };

  const handleSendMessage = () => {
    if (inputMessage.trim()) {
      addMessage('user', inputMessage);
      processUserMessage(inputMessage);
      setInputMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const resetOrder = () => {
    setCart([]);
    setCustomerInfo({ name: '', address: '', phone: '' });
    setOrderStage('greeting');
    addMessage('bot', 'Order reset! How can I help you today?');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bot className="w-8 h-8" />
                <div>
                  <h1 className="text-2xl font-bold">FoodBot</h1>
                  <p className="text-purple-100">Your personal food delivery assistant</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm text-purple-100">Order Total</p>
                  <p className="text-xl font-bold">${getTotal()}</p>
                </div>
                <div className="relative">
                  <ShoppingCart className="w-6 h-6" />
                  {cart.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                      {cart.length}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex h-[600px]">
            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t p-4">
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Type your message..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    disabled={orderStage === 'complete'}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={orderStage === 'complete'}
                    className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:bg-gray-400 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
                {orderStage === 'complete' && (
                  <button
                    onClick={resetOrder}
                    className="mt-2 w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Start New Order
                  </button>
                )}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="w-80 border-l bg-gray-50 p-6">
              <OrderSummary cart={cart} customerInfo={customerInfo} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
