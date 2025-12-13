import React from 'react';
import { Calculator, Users, DollarSign } from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: 'home' | 'login' | 'signup' | 'dashboard') => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="flex justify-between items-center px-8 py-6">
        <h1 
          className="text-2xl font-bold text-indigo-600 italic cursor-pointer hover:text-indigo-800 transition-colors"
          onClick={() => onNavigate('home')}
        >
          Smart Expense Splitter
        </h1>
        <div className="flex gap-4">
          <button
            onClick={() => onNavigate('login')}
            className="text-indigo-600 hover:text-indigo-800 font-medium transition-colors px-4 py-2"
          >
            Login
          </button>
          <button
            onClick={() => onNavigate('signup')}
            className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
          >
            Register
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div className="text-center px-8 py-16">
        <h2 className="text-5xl font-bold text-gray-800 mb-6">
          Split Bills, Share Smiles
        </h2>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto">
          Make group expenses simple and fair. Track, split, and settle bills with
          friends, family, and roommates effortlessly.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <button
            onClick={() => onNavigate('signup')}
            className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition-colors font-medium text-lg"
          >
            Get Started Free
          </button>
          <button
            onClick={() => onNavigate('login')}
            className="border-2 border-indigo-600 text-indigo-600 px-8 py-3 rounded-lg hover:bg-indigo-50 transition-colors font-medium text-lg"
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Features Section */}
      <div className="px-8 py-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-6">
              <Calculator className="w-6 h-6 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Smart Splitting</h3>
            <p className="text-gray-600">
              Automatically calculate who owes what with equal or custom splits.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Group Management</h3>
            <p className="text-gray-600">
              Create groups for different activities and track expenses separately.
            </p>
          </div>

          <div className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-6">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-4">Easy Settlement</h3>
            <p className="text-gray-600">
              See who owes whom and settle debts with simple tracking.
            </p>
          </div>
        </div>
      </div>

      {/* How It Works Section */}
      <div className="bg-white px-8 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-16">
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">1</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Create Group</h3>
              <p className="text-gray-600 text-sm">
                Add friends and family to your expense group
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">2</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Add Expenses</h3>
              <p className="text-gray-600 text-sm">
                Log shared expenses with details and categories
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">3</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Auto Split</h3>
              <p className="text-gray-600 text-sm">
                Let the app calculate fair splits automatically
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-indigo-600">4</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Settle Up</h3>
              <p className="text-gray-600 text-sm">
                Track payments and settle balances easily
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 px-8 py-6">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-600 text-sm">
            Designed by <span className="font-medium">Readdy</span>
          </p>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;