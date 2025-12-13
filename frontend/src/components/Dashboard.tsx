import React from 'react';
import { Bell, User, ChevronDown, Plus, Users, DollarSign, Calendar } from 'lucide-react';

interface DashboardProps {
  onNavigate: (page: 'home' | 'login' | 'signup' | 'dashboard' | 'create-group' | 'groups' | 'group-detail' | 'add-expense' | 'custom-split') => void;
  onLogout: () => void;
  user: any;
  groups: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ onNavigate, onLogout, user, groups }) => {
  const totalBalance = groups.reduce((total, group) => {
    // Calculate user's balance across all groups
    return total + (group.userBalance || 0);
  }, 0);
  
  const totalExpensesThisMonth = groups.reduce((total, group) => {
    // Calculate total expenses for current month
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    return total + (group.monthlyExpenses?.[`${currentYear}-${currentMonth}`] || 0);
  }, 0);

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
              <button className="text-indigo-600 font-medium border-b-2 border-indigo-600 pb-1">
                Dashboard
              </button>
              <button 
                onClick={() => onNavigate('groups')}
                className="text-gray-600 hover:text-gray-900 font-medium"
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
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  2
                </span>
              </button>
              
              <div className="flex items-center space-x-2">
                <User className="w-8 h-8 text-gray-600" />
                <div className="flex items-center space-x-1">
                  <span className="text-gray-700 font-medium">{user.name}</span>
                  <ChevronDown className="w-4 h-4 text-gray-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {user?.name?.split(' ')[0] || 'User'}!</h1>
          <p className="text-gray-600">Manage your groups and track expenses</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Total Balance */}
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Total Balance</h3>
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-green-600" />
              </div>
            </div>
            <div className={`text-2xl font-bold mb-1 ${totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalBalance >= 0 ? `+₹${totalBalance}` : `₹${totalBalance}`}
            </div>
            <p className="text-sm text-gray-600">
              {totalBalance >= 0 ? 'You are owed' : 'You owe'}
            </p>
          </div>

          {/* Active Groups */}
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">Active Groups</h3>
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-blue-600 mb-1">{groups.length}</div>
            <p className="text-sm text-gray-600">Groups you're in</p>
          </div>

          {/* This Month */}
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-gray-600">This Month</h3>
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-purple-600" />
              </div>
            </div>
            <div className="text-2xl font-bold text-purple-600 mb-1">₹{totalExpensesThisMonth}</div>
            <p className="text-sm text-gray-600">Total expenses</p>
          </div>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Create New Group */}
          <button
            onClick={() => onNavigate('create-group')}
            className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-6 text-white hover:from-indigo-600 hover:to-purple-700 transition-all transform hover:scale-105 w-full text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <Plus className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold mb-1">Create New Group</h3>
                <p className="text-indigo-100">Start splitting expenses with friends</p>
              </div>
            </div>
          </button>

          {/* Manage All Groups */}
          <button
            onClick={() => onNavigate('groups')}
            className="bg-white rounded-xl shadow-sm p-6 border hover:shadow-md transition-shadow w-full text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-gray-600" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900 mb-1">Manage All Groups</h3>
                <p className="text-gray-600">View and organize your groups</p>
              </div>
            </div>
          </button>
        </div>

        {/* Logout Button */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={onLogout}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
          >
            Logout
          </button>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;