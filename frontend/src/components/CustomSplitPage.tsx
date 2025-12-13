  // src/pages/CustomSplitPage.tsx

  import React, { useState } from 'react';
  import { Bell, User, ChevronDown, Save, X } from 'lucide-react';
  import type { Page, Group, Expense } from '../types';

  interface CustomSplitPageProps {
    onNavigate: (page: Page) => void;
    group: Group;
    expense: Expense;
    onCustomSplit: (customSplits: { userId: number; amount: number }[]) => void;
    user: any;
  }

  const CustomSplitPage: React.FC<CustomSplitPageProps> = ({ 
    onNavigate, 
    group, 
    expense, 
    onCustomSplit,
    user 
  }) => {
    // Get members from group
    const members = group.groupMembers || [];
    const totalAmount = expense.amount;
    
    // Initialize custom splits with equal split as default
    const [customSplits, setCustomSplits] = useState(
      members.map(member => ({
        userId: member.user.userId,
        userName: member.user.name,
        amount: totalAmount / members.length,
        isIncluded: true
      }))
    );
    
    const [remainingAmount, setRemainingAmount] = useState(0);

    const handleAmountChange = (userId: number, amount: string) => {
      const newAmount = parseFloat(amount) || 0;
      
      const updatedSplits = customSplits.map(split => 
        split.userId === userId 
          ? { ...split, amount: newAmount }
          : split
      );
      
      setCustomSplits(updatedSplits);
      
      // Calculate remaining amount
      const totalEntered = updatedSplits.reduce((sum, split) => sum + split.amount, 0);
      setRemainingAmount(totalAmount - totalEntered);
    };

    const handleToggleMember = (userId: number) => {
      const updatedSplits = customSplits.map(split => 
        split.userId === userId 
          ? { ...split, isIncluded: !split.isIncluded }
          : split
      );
      
      // Recalculate amounts for included members
      const includedMembers = updatedSplits.filter(split => split.isIncluded);
      const equalShare = includedMembers.length > 0 ? totalAmount / includedMembers.length : 0;
      
      const finalSplits = updatedSplits.map(split => ({
        ...split,
        amount: split.isIncluded ? equalShare : 0
      }));
      
      setCustomSplits(finalSplits);
      setRemainingAmount(0);
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      
      // Prepare splits for API
      const splitsForAPI = customSplits
        .filter(split => split.isIncluded && split.amount > 0)
        .map(split => ({
          userId: split.userId,
          amount: split.amount
        }));
      
      onCustomSplit(splitsForAPI);
      onNavigate('group-detail');
    };

    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <button
                onClick={() => onNavigate('home')}
                className="text-2xl font-bold text-indigo-600 italic hover:text-indigo-800 transition-colors"
              >
                Smart Expense Splitter
              </button>

              <nav className="hidden md:flex space-x-8">
                <button className="text-gray-600 hover:text-gray-900 font-medium">
                  Custom Split
                </button>
              </nav>

              <div className="flex items-center space-x-2">
                <User className="w-8 h-8 text-gray-600" />
                <span className="text-gray-700 font-medium">{user?.name || 'User'}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-xl shadow-sm p-8">
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Custom Split</h1>
              <p className="text-gray-600">
                Customize how ₹{totalAmount} for "{expense.description}" is split
              </p>
            </div>

            {/* Expense Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-gray-900">{expense.description}</h3>
                  <p className="text-gray-600">Total: ₹{totalAmount}</p>
                </div>
                <div className="text-right">
                  <div className={`text-2xl font-bold ${remainingAmount === 0 ? 'text-green-600' : 'text-red-600'}`}>
                    Remaining: ₹{remainingAmount.toFixed(2)}
                  </div>
                  <p className="text-sm text-gray-600">
                    {remainingAmount === 0 ? 'Perfect split!' : 'Adjust amounts to match total'}
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Members List */}
              <div className="space-y-4 mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Split Among Members</h3>
                
                {customSplits.map((member) => (
                  <div key={member.userId} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <button
                        type="button"
                        onClick={() => handleToggleMember(member.userId)}
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          member.isIncluded 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-gray-100 text-gray-400'
                        }`}
                      >
                        {member.isIncluded ? '✓' : '✕'}
                      </button>
                      <div>
                        <div className="font-medium text-gray-900">{member.userName}</div>
                        <div className="text-sm text-gray-600">
                          {member.isIncluded ? 'Included in split' : 'Excluded from split'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="text-lg font-bold text-gray-900">
                        ₹{member.amount.toFixed(2)}
                      </div>
                      {member.isIncluded && (
                        <div className="w-48">
                          <input
                            type="number"
                            value={member.amount}
                            onChange={(e) => handleAmountChange(member.userId, e.target.value)}
                            step="0.01"
                            min="0"
                            className="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                            placeholder="Enter amount"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div className="flex space-x-4 mb-8">
                <button
                  type="button"
                  onClick={() => {
                    const equalShare = totalAmount / customSplits.filter(s => s.isIncluded).length;
                    const updated = customSplits.map(split => ({
                      ...split,
                      amount: split.isIncluded ? equalShare : 0
                    }));
                    setCustomSplits(updated);
                    setRemainingAmount(0);
                  }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                >
                  Reset to Equal Split
                </button>
                
                <button
                  type="button"
                  onClick={() => {
                    const updated = customSplits.map(split => ({
                      ...split,
                      isIncluded: true
                    }));
                    const equalShare = totalAmount / updated.length;
                    const final = updated.map(split => ({
                      ...split,
                      amount: equalShare
                    }));
                    setCustomSplits(final);
                    setRemainingAmount(0);
                  }}
                  className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200"
                >
                  Include All Members
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-6 border-t">
                <button
                  type="button"
                  onClick={() => onNavigate('add-expense')}
                  className="flex items-center space-x-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                >
                  <X className="w-4 h-4" />
                  <span>Cancel</span>
                </button>
                
                <div className="flex items-center space-x-4">
                  {remainingAmount !== 0 && (
                    <div className="text-red-600 font-medium">
                      ₹{remainingAmount.toFixed(2)} remaining to allocate
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={remainingAmount !== 0}
                    className="flex items-center space-x-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Custom Split</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </main>
      </div>
    );
  };

  export default CustomSplitPage;