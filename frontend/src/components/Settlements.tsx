// src/pages/SettlementPage.tsx

import React, { useState, useEffect } from 'react';
import { Bell, User, ChevronDown, CheckCircle, XCircle, ArrowLeft } from 'lucide-react';
import type { Page, Group, User as UserType, SettlementDTO } from '../types';
import { settlementsAPI } from '../services/api';

interface SettlementPageProps {
  onNavigate: (page: Page) => void;
  group: Group;
  user: UserType;
}

const SettlementPage: React.FC<SettlementPageProps> = ({ 
  onNavigate, 
  group, 
  user 
}) => {
  const [settlements, setSettlements] = useState<SettlementDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);

  // Load settlements on page load
  useEffect(() => {
    loadSettlements();
  }, [group.groupId]);

  const loadSettlements = async () => {
    try {
      setLoading(true);
      const response = await settlementsAPI.calculate(group.groupId);
      setSettlements(response.settlements || []);
    } catch (error) {
      console.error('Error loading settlements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      setCalculating(true);
      const response = await settlementsAPI.calculate(group.groupId);
      setSettlements(response.settlements || []);
    } catch (error) {
      alert('Failed to recalculate settlements');
      console.error(error);
    } finally {
      setCalculating(false);
    }
  };

  const handleMarkAsPaid = async (settlement: SettlementDTO, index: number) => {
    try {
      // For now, just remove from list (simulate marking as paid)
      const updatedSettlements = settlements.filter((_, i) => i !== index);
      setSettlements(updatedSettlements);
      
      alert(`Marked as paid: ${settlement.fromUserName} → ${settlement.toUserName} ₹${settlement.amount}`);
      
      // TODO: Call actual API when settlement IDs are available
      // await settlementsAPI.markAsPaid(settlement.settlementId);
    } catch (error) {
      alert('Failed to mark as paid');
      console.error(error);
    }
  };

  const handleSendReminder = (settlement: SettlementDTO) => {
    alert(`Reminder sent to ${settlement.fromUserName} to pay ₹${settlement.amount} to ${settlement.toUserName}`);
  };

  const totalAmount = settlements.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <button
              onClick={() => onNavigate('home')}
              className="text-2xl font-bold text-indigo-600 italic hover:text-indigo-800 transition-colors"
            >
              Smart Expense Splitter
            </button>

            {/* Navigation */}
            <nav className="hidden md:flex space-x-8">
              <button 
                onClick={() => onNavigate('dashboard')}
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Dashboard
              </button>
              <button 
                onClick={() => onNavigate('groups')}
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Groups
              </button>
              <button className="text-indigo-600 font-medium border-b-2 border-indigo-600 pb-1">
                Settlements
              </button>
            </nav>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900">
                <Bell className="w-5 h-5" />
              </button>
              
              <div className="flex items-center space-x-2">
                <User className="w-8 h-8 text-gray-600" />
                <div className="flex items-center space-x-1">
                  <span className="text-gray-700 font-medium">{user?.name || 'User'}</span>
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <button
            onClick={() => onNavigate('group-detail')}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Group</span>
          </button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Settle Up - {group.groupName}
              </h1>
              <p className="text-gray-600">
                Track and manage debt settlements between members
              </p>
            </div>
            <button
              onClick={handleRecalculate}
              disabled={calculating}
              className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 font-medium"
            >
              {calculating ? 'Recalculating...' : 'Recalculate'}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="text-2xl font-bold text-blue-600 mb-1">{settlements.length}</div>
            <div className="text-sm text-gray-600">Pending Settlements</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="text-2xl font-bold text-green-600 mb-1">₹{totalAmount}</div>
            <div className="text-sm text-gray-600">Total Amount</div>
          </div>
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="text-2xl font-bold text-purple-600 mb-1">{group.groupMembers?.length || 0}</div>
            <div className="text-sm text-gray-600">Group Members</div>
          </div>
        </div>

        {/* Settlements List */}
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Settlement Transactions</h2>
            <div className="text-sm text-gray-600">
              Minimal transactions to settle all debts
            </div>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Calculating settlements...</p>
            </div>
          ) : settlements.length > 0 ? (
            <div className="space-y-6">
              {settlements.map((settlement, index) => (
                <div key={index} className="p-6 border rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                          <span className="font-bold text-red-600">{settlement.fromUserName.charAt(0)}</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-lg font-bold text-red-600">
                            {settlement.fromUserName}
                          </div>
                          <div className="text-gray-600">owes</div>
                          <div className="text-lg font-bold text-green-600">
                            {settlement.toUserName}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-3xl font-bold text-gray-900">₹{settlement.amount}</div>
                      <div className="text-sm text-gray-600">to be paid</div>
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleMarkAsPaid(settlement, index)}
                      className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">Mark as Paid</span>
                    </button>
                    <button
                      onClick={() => handleSendReminder(settlement)}
                      className="flex-1 flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <XCircle className="w-5 h-5" />
                      <span className="font-medium">Send Reminder</span>
                    </button>
                  </div>
                </div>
              ))}

              {/* Summary */}
              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-xl">
                <h3 className="text-lg font-bold text-blue-900 mb-2">Summary</h3>
                <p className="text-blue-700">
                  After completing these {settlements.length} transaction{settlements.length !== 1 ? 's' : ''}, 
                  all balances in the group will be settled to zero.
                </p>
                <p className="text-blue-600 text-sm mt-2">
                  Total amount to be transferred: <span className="font-bold">₹{totalAmount}</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">All Settled Up!</h3>
              <p className="text-gray-600 mb-6">No pending settlements in this group</p>
              <button
                onClick={handleRecalculate}
                className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700"
              >
                Recalculate Balances
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SettlementPage;