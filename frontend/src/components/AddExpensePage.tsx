// src/pages/AddExpensePage.tsx - UPDATED

import React, { useState } from 'react';
import { Bell, User, ChevronDown } from 'lucide-react';
import type { Page, Group, User as UserType } from '../types';

interface AddExpensePageProps {
  onNavigate: (page: Page) => void;
  group: Group;
  user: UserType;
  onAddExpense: (expenseData: any) => Promise<void>;
  onNavigateToCustomSplit?: (expenseData: any) => void; // ADD THIS PROP
}

const AddExpensePage: React.FC<AddExpensePageProps> = ({ 
  onNavigate, 
  group, 
  user, 
  onAddExpense,
  onNavigateToCustomSplit // ADD THIS
}) => {
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [paidByUserId, setPaidByUserId] = useState<number>(user.userId);
  const [splitType, setSplitType] = useState<'equal' | 'custom'>('equal');

  // Get members from group
  const members = group.groupMembers || [];
  
  const categories = ['Food', 'Travel', 'Entertainment', 'Shopping', 'Bills', 'Other'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!description.trim() || !amount.trim() || !paidByUserId) {
      alert('Please fill in all required fields');
      return;
    }

    const expenseData = {
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      paidByUserId,
      splitType: splitType
    };

    if (splitType === 'custom') {
      // Navigate to custom split page instead of directly adding expense
      if (onNavigateToCustomSplit) {
        onNavigateToCustomSplit(expenseData);
      } else {
        alert('Custom split is not available. Please try equal split.');
      }
    } else {
      // For equal split, submit directly
      await onAddExpense(expenseData);
    }
  };

  // Update the split type buttons to handle custom split properly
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
                className="text-indigo-600 font-medium border-b-2 border-indigo-600 pb-1"
              >
                Groups
              </button>
              <button className="text-gray-600 hover:text-gray-900 font-medium">
                All Expenses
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
        <div className="bg-white rounded-xl shadow-sm p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Add New Expense</h1>
            <p className="text-gray-600">Add expense for {group.groupName}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Lunch at Restaurant"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-2">
                Amount (₹) *
              </label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="1200"
                min="0"
                step="0.01"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Paid By */}
            <div>
              <label htmlFor="paidBy" className="block text-sm font-medium text-gray-700 mb-2">
                Paid by *
              </label>
              <select
                id="paidBy"
                value={paidByUserId}
                onChange={(e) => setPaidByUserId(parseInt(e.target.value))}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                required
              >
                <option value="">Select member</option>
                {members.map(member => (
                  <option key={member.user.userId} value={member.user.userId}>
                    {member.user.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Split Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-4">
                Split Type *
              </label>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setSplitType('equal')}
                  className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                    splitType === 'equal'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Split Equally
                </button>
                <button
                  type="button"
                  onClick={() => setSplitType('custom')}
                  className={`px-6 py-3 rounded-lg font-medium transition-colors ${
                    splitType === 'custom'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Custom Split
                </button>
              </div>
              {splitType === 'custom' && (
                <p className="mt-2 text-sm text-gray-600">
                  You'll be able to specify custom amounts for each member on the next page
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t">
              <button
                type="button"
                onClick={() => onNavigate('group-detail')}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                {splitType === 'custom' ? 'Continue to Custom Split' : 'Add Expense'}
              </button>
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="mt-8 text-right">
          <p className="text-gray-600 text-sm">
            Designed by <span className="font-medium">Readdy</span>
          </p>
        </div>
      </main>
    </div>
  );
};

export default AddExpensePage;