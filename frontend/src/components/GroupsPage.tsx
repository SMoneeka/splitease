import React from 'react';
import { Bell, User, ChevronDown, Plus, Users, Calendar, DollarSign } from 'lucide-react';

interface GroupsPageProps {
  onNavigate: (page: 'home' | 'login' | 'signup' | 'dashboard' | 'create-group' | 'groups' | 'group-detail' | 'add-expense' | 'custom-split') => void;
  user: any;
  groups: any[];
  onSelectGroup: (group: any) => void;
}

const GroupsPage: React.FC<GroupsPageProps> = ({ onNavigate, user, groups, onSelectGroup }) => {
  const handleGroupClick = (group: any) => {
    onSelectGroup(group);
    onNavigate('group-detail');
  };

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
              <button className="text-indigo-600 font-medium border-b-2 border-indigo-600 pb-1">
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
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">All Groups</h1>
            <p className="text-gray-600">Manage your expense groups</p>
          </div>
          <button
            onClick={() => onNavigate('create-group')}
            className="flex items-center space-x-2 bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Group</span>
          </button>
        </div>

        {/* Groups Grid */}
        {groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <div
                key={group.groupId}
                onClick={() => handleGroupClick(group)}
                className="bg-white rounded-xl shadow-sm p-6 border hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-bold text-gray-900">{group.groupName}</h3>
                  <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                    <Users className="w-5 h-5 text-indigo-600" />
                  </div>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">
                  {group.description || 'No description'}
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Members</span>
                    <span className="font-medium text-gray-900">{group.groupMembers?.length || 0}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Total Spent</span>
                    <span className="font-medium text-gray-900">₹{group.totalSpent || 0}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Expenses</span>
                    <span className="font-medium text-gray-900">{group.expenses?.length || 0}</span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    Created {new Date(group.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Groups Yet</h3>
            <p className="text-gray-600 mb-6">Create your first group to start splitting expenses</p>
            <button
              onClick={() => onNavigate('create-group')}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              Create Your First Group
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="text-gray-600 text-sm">
            Designed by <span className="font-medium">Readdy</span>
          </p>
        </div>
      </main>
    </div>
  );
};

export default GroupsPage;