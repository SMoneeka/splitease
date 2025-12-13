// src/services/api.ts

import type { 
  User, UserLoginDTO, UserRegisterDTO, UserSummaryDTO,
  Group, GroupRequestDTO, GroupSummaryDTO, GroupDashboardDTO,
  Expense, ExpenseRequestDTO, ExpenseResponseDTO,
  SettlementResponseDTO
} from '../types';

const API_BASE_URL = 'http://localhost:8081/api';

// SIMPLE WORKING VERSION - No interface issues
const apiCall = async <T>(endpoint: string, options: RequestInit = {}, userId?: number): Promise<T> => {
  console.log(`Making API call to: ${API_BASE_URL}${endpoint}`);
  console.log('Options:', { ...options, userId });
  
  // Create headers using Headers class (the proper way)
  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  
  // Add User-Id header if provided
  if (userId) {
    headers.set('User-Id', userId.toString());
  }
  
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers, // Headers object works perfectly
  });

  console.log('Response status:', response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.error('API Error Response:', errorText);
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  console.log('Response data:', data);
  return data;
};

// Authentication API
export const authAPI = {
  login: async (credentials: UserLoginDTO): Promise<User> => {
    return apiCall<User>('/users/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  register: async (userData: UserRegisterDTO): Promise<User> => {
    return apiCall<User>('/users/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },
  
  getSummary: async (userId: number): Promise<UserSummaryDTO> => {
    return apiCall<UserSummaryDTO>(`/users/${userId}/summary`);
  },
};

// Groups API
export const groupsAPI = {
  create: async (groupData: GroupRequestDTO, userId: number): Promise<Group> => {
    return apiCall<Group>('/groups', {
      method: 'POST',
      body: JSON.stringify(groupData),
    }, userId);
  },

  getAll: async (userId: number): Promise<GroupSummaryDTO[]> => {
    return apiCall<GroupSummaryDTO[]>(`/groups/user/${userId}`);
  },

  getById: async (groupId: number): Promise<Group> => {
    return apiCall<Group>(`/groups/${groupId}`);
  },

  getDashboard: async (groupId: number): Promise<GroupDashboardDTO> => {
    return apiCall<GroupDashboardDTO>(`/groups/${groupId}/dashboard`);
  },

  settle: async (groupId: number): Promise<SettlementResponseDTO> => {
    return apiCall<SettlementResponseDTO>(`/groups/${groupId}/settle`, {
      method: 'POST',
    });
  },
  
  addMember: async (groupId: number, email: string): Promise<any> => {
    return apiCall(`/groups/${groupId}/members?email=${email}`, {
      method: 'POST',
    });
  },
};

// Expenses API
export const expensesAPI = {
  create: async (expenseData: ExpenseRequestDTO): Promise<ExpenseResponseDTO> => {
    return apiCall<ExpenseResponseDTO>('/expenses', {
      method: 'POST',
      body: JSON.stringify(expenseData),
    });
  },

  getById: async (expenseId: number): Promise<ExpenseResponseDTO> => {
    return apiCall<ExpenseResponseDTO>(`/expenses/${expenseId}`);
  },

  update: async (expenseId: number, expenseData: Partial<ExpenseRequestDTO>): Promise<ExpenseResponseDTO> => {
    return apiCall<ExpenseResponseDTO>(`/expenses/${expenseId}`, {
      method: 'PUT',
      body: JSON.stringify(expenseData),
    });
  },

  delete: async (expenseId: number): Promise<void> => {
    await apiCall(`/expenses/${expenseId}`, {
      method: 'DELETE',
    });
  },
};

// Settlements API
export const settlementsAPI = {
  calculate: async (groupId: number): Promise<SettlementResponseDTO> => {
    return apiCall<SettlementResponseDTO>(`/settlements/${groupId}/calculate`, {
      method: 'POST',
    });
  },

  markAsPaid: async (settlementId: number): Promise<void> => {
    await apiCall(`/settlements/${settlementId}/mark-paid`, {
      method: 'PUT',
    });
  },
};