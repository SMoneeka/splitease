// src/pages/GroupDetailPage.tsx

import React from 'react';
// import SettlementPage from './components/Settlements';
import { Plus, Users, DollarSign, Calendar, Bell, User, ChevronDown } from 'lucide-react';
import type { Page, Group, User as UserType } from '../types';

interface GroupDetailPageProps {
  onNavigate: (page: Page) => void;
  group: Group;
  user: UserType;
  onSettle: () => Promise<void>;
}

const GroupDetailPage: React.FC<GroupDetailPageProps> = ({ 
  onNavigate, 
  group, 
  user, 
  onSettle 
}) => {
  // Members are already in group.groupMembers
  const members = group.groupMembers || [];
  
  // Recent expenses
  const recentExpenses = group.expenses || [];
  
  // Calculate category breakdown
  const categoryBreakdown = recentExpenses.reduce((acc: Record<string, number>, expense) => {
    const category = expense.category || 'Other';
    acc[category] = (acc[category] || 0) + expense.amount;
    return acc;
  }, {});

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
                Expenses
              </button>
            </nav>

            {/* User Menu */}
            <div className="flex items-center space-x-4">
              <button className="relative p-2 text-gray-600 hover:text-gray-900">
                <Bell className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  2
                </span>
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Group Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">{group.groupName}</h1>
              <p className="text-gray-600">{group.description || 'No description'}</p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => onNavigate('add-expense')}
                className="flex items-center space-x-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add Expense</span>
              </button>
              <button
  onClick={() => onNavigate('settlement')} // Changed this line
  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
>
  Settle Balance
</button>
            </div>
          </div>
          
          <div className="flex items-center space-x-4 mt-4 text-sm text-gray-600">
            <div className="flex items-center">
              <Users className="w-4 h-4 mr-1" />
              <span>{members.length} members</span>
            </div>
            <div className="flex items-center">
              <DollarSign className="w-4 h-4 mr-1" />
              <span>₹{group.totalSpent || 0} total spent</span>
            </div>
            <div className="flex items-center">
              <Calendar className="w-4 h-4 mr-1" />
              <span>Created {new Date(group.createdAt).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Group Members */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Group Members</h2>
            <div className="space-y-4">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900">{member.user.name}</div>
                    <div className="text-sm text-gray-600">{member.email}</div>
                  </div>
                  <div className={`font-bold ${member.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {member.balance >= 0 ? `+₹${member.balance}` : `₹${member.balance}`}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column - Recent Expenses */}
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Expenses</h2>
            {recentExpenses.length > 0 ? (
              <div className="space-y-4">
                {recentExpenses.slice(0, 5).map((expense) => (
                  <div key={expense.expenseId} className="p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-medium text-gray-900">{expense.description}</div>
                        <div className="text-sm text-gray-600">
                          Paid by {expense.paidBy.name} • {expense.category}
                        </div>
                      </div>
                      <div className="font-bold text-gray-900">₹{expense.amount}</div>
                    </div>
                    <div className="mt-2 text-xs text-gray-500">
                      Split {expense.splitType.toLowerCase()} among {expense.splits.length} people
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <DollarSign className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-gray-600">No expenses yet</p>
                <button
                  onClick={() => onNavigate('add-expense')}
                  className="mt-3 text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Add your first expense
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Category Breakdown */}
        {Object.keys(categoryBreakdown).length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Spending by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Object.entries(categoryBreakdown).map(([category, amount]) => (
                <div key={category} className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm text-gray-600">{category}</div>
                  <div className="font-bold text-gray-900 mt-1">₹{amount}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => onNavigate('groups')}
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            ← Back to Groups
          </button>
        </div>
      </main>
    </div>
  );
};

export default GroupDetailPage;