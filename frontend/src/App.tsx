// src/App.tsx - COMPLETE FIXED VERSION

import React, { useState, useEffect } from 'react';
import type { User, Group, Expense, Page } from './types';
import { authAPI, groupsAPI, expensesAPI } from './services/api';
import HomePage from './components/HomePage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';
import Dashboard from './components/Dashboard';
import CreateGroupPage from './components/CreateGroupPage';
import GroupDetailPage from './components/GroupDetailPage';
import AddExpensePage from './components/AddExpensePage';
import CustomSplitPage from './components/CustomSplitPage';
import GroupsPage from './components/GroupsPage';
import SettlementPage from './components/Settlements';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupSummaries, setGroupSummaries] = useState<any[]>([]);
  const [currentGroup, setCurrentGroup] = useState<Group | null>(null);
  const [currentExpense, setCurrentExpense] = useState<Expense | null>(null); // ADD THIS
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const hash = window.location.hash.replace('#', '');
      const validPages: Page[] = ['home', 'login', 'signup', 'dashboard', 'create-group', 'groups', 'group-detail', 'add-expense', 'custom-split', 'settlement'];
      if (validPages.includes(hash as Page)) {
        setCurrentPage(hash as Page);
      }
    };

    const initialHash = window.location.hash.replace('#', '');
    const validPages: Page[] = ['home', 'login', 'signup', 'dashboard', 'create-group', 'groups', 'group-detail', 'add-expense', 'custom-split', 'settlement'];
    if (validPages.includes(initialHash as Page)) {
      setCurrentPage(initialHash as Page);
    }

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
    window.location.hash = page;
  };

  const loadUserGroups = async (userId: number) => {
    try {
      // Load group summaries for dashboard
      const summaries = await groupsAPI.getAll(userId);
      setGroupSummaries(summaries);
      
      // Optionally load full details for first few groups
      const groupPromises = summaries.slice(0, 3).map(summary => 
        groupsAPI.getById(summary.groupId)
      );
      const groups = await Promise.all(groupPromises);
      setGroups(groups);
    } catch (error) {
      console.error('Error loading groups:', error);
    }
  };

  const handleSelectGroup = async (groupSummary: any) => {
    try {
      const group = await groupsAPI.getById(groupSummary.groupId);
      setCurrentGroup(group);
      navigateTo('group-detail');
    } catch (error) {
      console.error('Error loading group details:', error);
      setError('Failed to load group details');
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const user = await authAPI.login({ email, password });
      setUser(user);
      setIsLoggedIn(true);
      
      // Load user's groups
      await loadUserGroups(user.userId);
      
      navigateTo('dashboard');
    } catch (error: any) {
      setError(error.message || 'Login failed. Please check your credentials.');
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (fullName: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const user = await authAPI.register({ name: fullName, email, password });
      setUser(user);
      setIsLoggedIn(true);
      
      // New user won't have groups
      setGroupSummaries([]);
      setGroups([]);
      
      navigateTo('dashboard');
    } catch (error: any) {
      setError(error.message || 'Registration failed. Please try again.');
      console.error('Signup error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUser(null);
    setGroups([]);
    setGroupSummaries([]);
    setCurrentGroup(null);
    setCurrentExpense(null);
    navigateTo('home');
  };

  const handleCreateGroup = async (groupData: { name: string; description: string; members: { name: string; email: string }[] }) => {
    if (!user) {
      setError('User not logged in');
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const memberEmails = groupData.members
        .filter(member => member.email.trim())
        .map(member => member.email);
      
      const groupRequest = {
        groupName: groupData.name,
        description: groupData.description,
        memberEmails
      };
      
      const group = await groupsAPI.create(groupRequest, user.userId);
      
      // Refresh groups list
      await loadUserGroups(user.userId);
      
      // Get the full group details for current group
      const fullGroup = await groupsAPI.getById(group.groupId);
      setCurrentGroup(fullGroup);
      navigateTo('group-detail');
    } catch (error: any) {
      console.error('Create group error:', error);
      setError(error.message || 'Failed to create group. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // NEW FUNCTION: Handle navigation to custom split page
  const handleNavigateToCustomSplit = (expenseData: any) => {
    if (!currentGroup || !user) {
      setError('Please select a group and ensure you are logged in');
      return;
    }

    // Create a temporary expense object
    const tempExpense: Expense = {
      expenseId: Date.now(), // temporary ID
      groupId: currentGroup.groupId,
      description: expenseData.description,
      amount: parseFloat(expenseData.amount),
      paidBy: user,
      category: expenseData.category,
      splitType: 'CUSTOM',
      splits: []
    };

    setCurrentExpense(tempExpense);
    navigateTo('custom-split');
  };

  // UPDATED: Handle add expense
  const handleAddExpense = async (expenseData: any) => {
    if (!currentGroup || !user) {
      setError('Please select a group and ensure you are logged in');
      return;
    }

    // If splitType is custom but no splits provided, navigate to custom split page
    if (expenseData.splitType === 'custom' && (!expenseData.splits || expenseData.splits.length === 0)) {
      handleNavigateToCustomSplit(expenseData);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const expenseRequest = {
        groupId: currentGroup.groupId,
        description: expenseData.description,
        amount: parseFloat(expenseData.amount),
        paidByUserId: expenseData.paidByUserId || user.userId,
        category: expenseData.category,
        splitType: expenseData.splitType.toUpperCase(),
        splits: expenseData.splitType === 'custom' ? expenseData.splits : []
      };
      
      const expense = await expensesAPI.create(expenseRequest);
      
      // Refresh group data to update totalSpent and balances
      const updatedGroup = await groupsAPI.getById(currentGroup.groupId);
      setCurrentGroup(updatedGroup);
      
      // Update groups list
      setGroups(prev => prev.map(g => g.groupId === updatedGroup.groupId ? updatedGroup : g));
      
      navigateTo('group-detail');
    } catch (error: any) {
      setError(error.message || 'Failed to add expense. Please try again.');
      console.error('Add expense error:', error);
    } finally {
      setLoading(false);
    }
  };

  // NEW FUNCTION: Handle custom split save
  const handleCustomSplitSave = async (customSplits: { userId: number; amount: number }[]) => {
    if (!currentExpense || !currentGroup || !user) {
      setError('Missing data for custom split');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const expenseRequest = {
        groupId: currentGroup.groupId,
        description: currentExpense.description,
        amount: currentExpense.amount,
        paidByUserId: currentExpense.paidBy.userId,
        category: currentExpense.category,
        splitType: 'CUSTOM',
        splits: customSplits
      };
      
      const expense = await expensesAPI.create(expenseRequest);
      
      // Refresh group data
      const updatedGroup = await groupsAPI.getById(currentGroup.groupId);
      setCurrentGroup(updatedGroup);
      setCurrentExpense(null); // Clear the temporary expense
      
      // Update groups list
      setGroups(prev => prev.map(g => g.groupId === updatedGroup.groupId ? updatedGroup : g));
      
      navigateTo('group-detail');
    } catch (error: any) {
      setError(error.message || 'Failed to save custom split expense.');
      console.error('Custom split error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSettle = async () => {
    if (!currentGroup) return;
    setLoading(true);
    setError(null);
    try {
      await groupsAPI.settle(currentGroup.groupId);
      const updatedGroup = await groupsAPI.getById(currentGroup.groupId);
      setCurrentGroup(updatedGroup);
      setGroups(prev => prev.map(g => g.groupId === updatedGroup.groupId ? updatedGroup : g));
    } catch (error: any) {
      setError(error.message || 'Failed to settle balances.');
      console.error('Settle error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage onNavigate={navigateTo} />;
      case 'login':
        return <LoginPage onNavigate={navigateTo} onLogin={handleLogin} loading={loading} error={error} />;
      case 'signup':
        return <SignupPage onNavigate={navigateTo} onSignup={handleSignup} loading={loading} error={error} />;
      case 'dashboard':
        return isLoggedIn && user ? (
          <Dashboard 
            onNavigate={navigateTo} 
            onLogout={handleLogout}
            user={user}
            groups={groupSummaries}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'create-group':
        return isLoggedIn && user ? (
          <CreateGroupPage 
            onNavigate={navigateTo} 
            onCreateGroup={handleCreateGroup}
            user={user}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'groups':
        return isLoggedIn && user ? (
          <GroupsPage 
            onNavigate={navigateTo} 
            user={user}
            groups={groupSummaries}
            onSelectGroup={handleSelectGroup}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'add-expense':
        return isLoggedIn && currentGroup && user ? (
          <AddExpensePage
            onNavigate={navigateTo}
            group={currentGroup}
            user={user}
            onAddExpense={handleAddExpense}
            onNavigateToCustomSplit={handleNavigateToCustomSplit}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'custom-split':
        return isLoggedIn && currentGroup && currentExpense && user ? (
          <CustomSplitPage
            onNavigate={navigateTo}
            group={currentGroup}
            expense={currentExpense}
            onCustomSplit={handleCustomSplitSave}
            user={user}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'settlement':
        return isLoggedIn && currentGroup && user ? (
          <SettlementPage 
            onNavigate={navigateTo}
            group={currentGroup}
            user={user}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      case 'group-detail':
        return isLoggedIn && currentGroup && user ? (
          <GroupDetailPage 
            onNavigate={navigateTo} 
            group={currentGroup}
            user={user}
            onSettle={handleSettle}
          />
        ) : (
          <HomePage onNavigate={navigateTo} />
        );
      default:
        return <HomePage onNavigate={navigateTo} />;
    }
  };

  return (
    <div className="min-h-screen">
      {error && (
        <div className="fixed top-4 right-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded z-50">
          {error}
          <button 
            onClick={() => setError(null)}
            className="float-right font-bold ml-4"
          >
            ×
          </button>
        </div>
      )}
      {renderPage()}
    </div>
  );
}

export default App;