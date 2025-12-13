package com.SpringBootProject.SplitEase.Service;

import com.SpringBootProject.SplitEase.DTO.RecentExpenseDTO;
import com.SpringBootProject.SplitEase.DTO.UserLoginDTO;
import com.SpringBootProject.SplitEase.DTO.UserRegisterDTO;
import com.SpringBootProject.SplitEase.DTO.UserSummaryDTO;
import com.SpringBootProject.SplitEase.Entities.Expense;
import com.SpringBootProject.SplitEase.Entities.GroupMember;
import com.SpringBootProject.SplitEase.Entities.User;
import com.SpringBootProject.SplitEase.Repository.ExpenseRepository;
import com.SpringBootProject.SplitEase.Repository.GroupMemberRepository;
import com.SpringBootProject.SplitEase.Repository.UserRepository;
import lombok.RequiredArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserService {
    private final GroupMemberRepository groupMemberRepository;
private final GroupService groupService;
private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder; // ✅ injected bean

    // Register a new user
    public User registerUser(UserRegisterDTO dto) {
        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new RuntimeException("Email already registered!");
        }

        User user = User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .passwordHash(passwordEncoder.encode(dto.getPassword())) // encode using injected bean
                .build();

        return userRepository.save(user);
    }

    // Login user
    public User loginUser(UserLoginDTO dto) {
        User user = userRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(dto.getPassword(), user.getPasswordHash())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    // Add this to your existing UserService
// Add this to your UserService
public UserSummaryDTO getUserSummary(Long userId) {
    // Get all groups for the user
    List<GroupMember> userGroups = groupMemberRepository.findByUser_UserId(userId);
    
    Double totalBalance = 0.0;
    Double totalOwedToYou = 0.0;
    Double totalYouOwe = 0.0;
    Integer activeGroupsCount = 0;
    Double totalExpensesThisMonth = 0.0;
    
    // Calculate balances across all groups
    for (GroupMember membership : userGroups) {
        Double balance = groupService.calculateMemberBalance(membership);
        totalBalance += balance;
        
        if (balance > 0) {
            totalOwedToYou += balance;
        } else {
            totalYouOwe += Math.abs(balance);
        }
        
        activeGroupsCount++;
    }
    
    // Calculate this month's expenses (simplified - get all expenses for now)
    List<Expense> userExpenses = expenseRepository.findByPaidBy_UserId(userId);
    totalExpensesThisMonth = userExpenses.stream()
            .mapToDouble(expense -> expense.getAmount().doubleValue())
            .sum();
    
    // Get recent expenses (last 5 across all groups)
    List<RecentExpenseDTO> recentExpenses = getRecentExpenses(userId);
    
    return UserSummaryDTO.builder()
            .totalBalance(totalBalance)
            .totalOwedToYou(totalOwedToYou)
            .totalYouOwe(totalYouOwe)
            .activeGroupsCount(activeGroupsCount)
            .totalExpensesThisMonth(totalExpensesThisMonth)
            .recentExpenses(recentExpenses)
            .build();
}

private List<RecentExpenseDTO> getRecentExpenses(Long userId) {
    // Get all groups user is member of
    List<GroupMember> userGroups = groupMemberRepository.findByUser_UserId(userId);
    List<Long> groupIds = userGroups.stream()
            .map(member -> member.getGroup().getGroupId())
            .collect(Collectors.toList());
    
    if (groupIds.isEmpty()) {
        return new ArrayList<>();
    }
    
    // Get recent expenses from all user's groups (last 5)
    List<Expense> recentExpenses = expenseRepository.findTop5ByGroup_GroupIdInOrderByExpenseIdDesc(groupIds);
    
    return recentExpenses.stream()
            .map((Expense expense) -> {  // ✅ EXPLICIT parameter type
                return RecentExpenseDTO.builder()
                        .expenseId(expense.getExpenseId())
                        .description(expense.getDescription())
                        .amount(expense.getAmount().doubleValue())
                        .groupId(expense.getGroup().getGroupId())
                        .groupName(expense.getGroup().getGroupName())
                        .paidByUserName(expense.getPaidBy().getName())
                        .build();
            })
            .collect(Collectors.toList());
}
}