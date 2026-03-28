import React from 'react';
import { ShoppingCart, Clock, MapPin, CreditCard, User } from 'lucide-react';

const OrderSummary = ({ cart, customerInfo }) => {
  const getTotal = () => {
    return cart.reduce((sum, item) => sum + item.price, 0).toFixed(2);
  };

  const getEstimatedDelivery = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + 35);
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          <ShoppingCart className="w-5 h-5 mr-2" />
          Order Summary
        </h3>
        
        {cart.length === 0 ? (
          <p className="text-gray-500 text-sm">Your cart is empty</p>
        ) : (
          <div className="space-y-2">
            {cart.map((item, index) => (
              <div key={index} className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-sm text-gray-700">{item.name}</span>
                <span className="text-sm font-medium text-gray-900">${item.price}</span>
              </div>
            ))}
            <div className="pt-3 mt-3 border-t-2 border-gray-300">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-800">Total:</span>
                <span className="font-bold text-lg text-purple-600">${getTotal()}</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {cart.length > 0 && (
        <>
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              Delivery Info
            </h3>
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="w-4 h-4 mr-2 text-purple-600" />
                <span>Est. delivery: {getEstimatedDelivery()}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <CreditCard className="w-4 h-4 mr-2 text-purple-600" />
                <span>Payment on delivery</span>
              </div>
            </div>
          </div>

          {(customerInfo.name || customerInfo.address || customerInfo.phone) && (
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2" />
                Customer Details
              </h3>
              <div className="space-y-2">
                {customerInfo.name && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Name:</span>
                    <span className="ml-2 text-gray-600">{customerInfo.name}</span>
                  </div>
                )}
                {customerInfo.address && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Address:</span>
                    <span className="ml-2 text-gray-600">{customerInfo.address}</span>
                  </div>
                )}
                {customerInfo.phone && (
                  <div className="text-sm">
                    <span className="font-medium text-gray-700">Phone:</span>
                    <span className="ml-2 text-gray-600">{customerInfo.phone}</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}

      <div className="bg-purple-50 rounded-lg p-4">
        <h4 className="font-medium text-purple-800 mb-2">Quick Commands:</h4>
        <ul className="text-xs text-purple-700 space-y-1">
          <li>• Type "menu" to see food options</li>
          <li>• Type "cart" to view your order</li>
          <li>• Type "checkout" when ready</li>
          <li>• Mention food items to add them</li>
        </ul>
      </div>
    </div>
  );
};

export default OrderSummary;
