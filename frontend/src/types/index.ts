// src/types/index.ts

// User Types
export interface User {
  userId: number;
  name: string;
  email: string;
  passwordHash?: string;
}

export interface UserLoginDTO {
  email: string;
  password: string;
}

export interface UserRegisterDTO {
  name: string;
  email: string;
  password: string;
}

export interface UserSummaryDTO {
  totalBalance: number;
  totalOwedToYou: number;
  totalYouOwe: number;
  activeGroupsCount: number;
  totalExpensesThisMonth: number;
  recentExpenses: RecentExpenseDTO[];
}

export interface RecentExpenseDTO {
  expenseId: number;
  description: string;
  amount: number;
  groupId: number;
  groupName: string;
  paidByUserName: string;
}

// Group Types
export interface Group {
  groupId: number;
  groupName: string;
  description: string;
  createdAt: string;
  groupMembers: GroupMemberResponseDTO[];
  expenses: ExpenseResponseDTO[];
  totalSpent: number;
}

export interface GroupMemberResponseDTO {
  id: number;
  user: UserResponseDTO;
  groupId: number;
  email: string;
  balance: number;
}

export interface UserResponseDTO {
  userId: number;
  name: string;
  email: string;
}

export interface GroupRequestDTO {
  groupName: string;
  description: string;
  memberEmails: string[];
}

export interface GroupSummaryDTO {
  groupId: number;
  groupName: string;
  description: string;
  memberCount: number;
  totalSpent: number;
  yourBalance: number;
}

export interface GroupDashboardDTO {
  groupDetails: Group;
  recentExpenses: ExpenseResponseDTO[];
  memberBalances: GroupMemberBalanceDTO[];
  pendingSettlements: SettlementDTO[];
}

export interface GroupMemberBalanceDTO {
  user: UserResponseDTO;
  balance: number;
}

// Expense Types
export interface Expense {
  expenseId: number;
  groupId: number;
  description: string;
  amount: number;
  paidBy: UserResponseDTO;
  category: string;
  splitType: 'EQUAL' | 'CUSTOM';
  splits: ExpenseSplitResponseDTO[];
}

export interface ExpenseResponseDTO {
  expenseId: number;
  groupId: number;
  description: string;
  amount: number;
  paidBy: UserResponseDTO;
  category: string;
  splitType: 'EQUAL' | 'CUSTOM';
  splits: ExpenseSplitResponseDTO[];
}

export interface ExpenseSplitResponseDTO {
  userId: number;
  userName: string;
  amount: number;
}

export interface ExpenseRequestDTO {
  groupId: number;
  description: string;
  amount: number;
  paidByUserId: number;
  category: string;
  splitType: 'EQUAL' | 'CUSTOM';
  splits: ExpenseSplitRequestDTO[];
}

export interface ExpenseSplitRequestDTO {
  userId: number;
  amount: number;
}

// Settlement Types
export interface Settlement {
  settlementId: number;
  fromUser: UserResponseDTO;
  toUser: UserResponseDTO;
  amount: number;
  paid: boolean;
}

// In types/index.ts
export interface SettlementDTO {
  settlementId?: number; // Add this
  fromUserId: number;
  fromUserName: string;
  toUserId: number;
  toUserName: string;
  amount: number;
}
export interface SettlementResponseDTO {
  groupId: number;
  settlements: SettlementDTO[];
}

// App Types
export type Page = 
  | 'home'
  | 'login'
  | 'signup'
  | 'dashboard'
  | 'create-group'
  | 'groups'
  | 'group-detail'
  | 'add-expense'
  | 'custom-split'
  | 'settlement';