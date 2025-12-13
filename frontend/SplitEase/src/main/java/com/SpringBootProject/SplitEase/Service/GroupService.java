package com.SpringBootProject.SplitEase.Service;

import com.SpringBootProject.SplitEase.DTO.*;
import com.SpringBootProject.SplitEase.Entities.*;
import com.SpringBootProject.SplitEase.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GroupService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final UserRepository userRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final SettlementRepository settlementRepository;

    // ----------------- CREATE GROUP (FIXED) -----------------
    @Transactional
    public GroupResponseDTO createGroup(GroupRequestDTO dto, Long creatorUserId) {
        // Get the logged-in user as creator
        User creator = userRepository.findById(creatorUserId)
                .orElseThrow(() -> new RuntimeException("Logged-in user not found with ID: " + creatorUserId));
        
        System.out.println("=== DEBUG: Creator is: " + creator.getName() + " ===");

        // Save group
        Group group = Group.builder()
                .groupName(dto.getGroupName())
                .description(dto.getDescription())
                .createdAt(LocalDateTime.now())
                .build();
        group = groupRepository.save(group);

        // ✅ ADD LOGGED-IN USER AS CREATOR AND MEMBER
        GroupMember creatorMember = GroupMember.builder()
                .group(group)
                .user(creator)
                .email(creator.getEmail())
                .build();
        groupMemberRepository.save(creatorMember);

        System.out.println("=== DEBUG: Creator added to group ===");

        // Add other members from the list
        if (dto.getMemberEmails() != null) {
            for (String email : dto.getMemberEmails()) {
                // Skip if it's the creator's own email
                if (!email.equals(creator.getEmail())) {
                    System.out.println("=== DEBUG: Adding member: " + email + " ===");
                    
                    User user = userRepository.findByEmail(email)
                            .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

                    GroupMember member = GroupMember.builder()
                            .group(group)
                            .user(user)
                            .email(email)
                            .build();
                    groupMemberRepository.save(member);
                    
                    System.out.println("=== DEBUG: Member added: " + user.getName() + " ===");
                }
            }
        }

        System.out.println("=== DEBUG: Group creation complete ===");
        return mapGroupToResponseDTO(group);
    }

    // ----------------- GET ALL GROUPS FOR USER -----------------
    public List<GroupResponseDTO> getAllGroupsByUserId(Long userId) {
        List<GroupMember> memberships = groupMemberRepository.findByUser_UserId(userId);
        return memberships.stream()
                .map(membership -> mapGroupToResponseDTO(membership.getGroup()))
                .collect(Collectors.toList());
    }

    // ----------------- GET GROUP BY ID -----------------
    public GroupResponseDTO getGroupById(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with ID: " + groupId));
        
        return mapGroupToResponseDTO(group);
    }

    // ----------------- GET USER GROUPS WITH SUMMARY -----------------
    public List<GroupSummaryDTO> getUserGroupsWithSummary(Long userId) {
        List<GroupMember> memberships = groupMemberRepository.findByUser_UserId(userId);
        
        return memberships.stream()
                .map(membership -> {
                    Group group = membership.getGroup();
                    
                    // Get member count
                    List<GroupMember> members = groupMemberRepository.findByGroup(group);
                    Long memberCount = (long) members.size();
                    
                    // Calculate total spent in this group
                    List<Expense> expenses = expenseRepository.findByGroupIdExplicit(group.getGroupId());
                    BigDecimal totalSpent = expenses.stream()
                            .map(Expense::getAmount)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    
                    // Calculate current user's balance in this group
                    Double yourBalance = calculateMemberBalance(membership);
                    
                    return GroupSummaryDTO.builder()
                            .groupId(group.getGroupId())
                            .groupName(group.getGroupName())
                            .description(group.getDescription())
                            .memberCount(memberCount)
                            .totalSpent(totalSpent.doubleValue())
                            .yourBalance(yourBalance)
                            .build();
                })
                .collect(Collectors.toList());
    }

    // ----------------- GET GROUP DASHBOARD -----------------
    public GroupDashboardDTO getGroupDashboard(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found with ID: " + groupId));
        
        // 1. Group details
        GroupResponseDTO groupDetails = mapGroupToResponseDTO(group);
        
        // 2. Recent expenses (last 10)
        List<Expense> recentExpenses = expenseRepository.findTop10ByGroup_GroupIdOrderByExpenseIdDesc(groupId);
        List<ExpenseResponseDTO> recentExpensesDTO = mapExpensesToDTO(recentExpenses);
        
        // 3. Member balances
        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        List<GroupMemberBalanceDTO> memberBalances = members.stream()
                .map(member -> GroupMemberBalanceDTO.builder()
                        .user(UserResponseDTO.builder()
                                .userId(member.getUser().getUserId())
                                .name(member.getUser().getName())
                                .email(member.getUser().getEmail())
                                .build())
                        .balance(calculateMemberBalance(member))
                        .build())
                .collect(Collectors.toList());
        
        // 4. Pending settlements (unpaid ones)
        List<Settlement> pendingSettlements = settlementRepository.findByGroupAndPaidFalse(group);
        List<SettlementDTO> pendingSettlementsDTO = pendingSettlements.stream()
                .map(s -> SettlementDTO.builder()
                        .fromUserId(s.getFromUser().getUserId())
                        .fromUserName(s.getFromUser().getName())
                        .toUserId(s.getToUser().getUserId())
                        .toUserName(s.getToUser().getName())
                        .amount(s.getAmount())
                        .build())
                .collect(Collectors.toList());
        
        return GroupDashboardDTO.builder()
                .groupDetails(groupDetails)
                .recentExpenses(recentExpensesDTO)
                .memberBalances(memberBalances)
                .pendingSettlements(pendingSettlementsDTO)
                .build();
    }

    // ----------------- CALCULATE MEMBER BALANCE -----------------
    public Double calculateMemberBalance(GroupMember member) {
        Group group = member.getGroup();
        Long groupId = group.getGroupId();
        Long userId = member.getUser().getUserId();
        
        // What they owe (from splits)
        List<ExpenseSplit> memberSplits = expenseSplitRepository.findByGroupIdAndUserId(groupId, userId);
        BigDecimal owes = memberSplits.stream()
                .map(ExpenseSplit::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // What they're owed (from expenses they paid)
        List<Expense> memberPaidExpenses = expenseRepository.findByGroupIdAndPaidByUserId(groupId, userId);
        BigDecimal owed = memberPaidExpenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Adjust with settlements
        List<Settlement> groupSettlements = settlementRepository.findByGroup(group);
        BigDecimal paidViaSettlements = groupSettlements.stream()
                .filter(s -> Boolean.TRUE.equals(s.getPaid()))
                .filter(s -> s.getFromUser().getUserId().equals(userId))
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal receivedViaSettlements = groupSettlements.stream()
                .filter(s -> Boolean.TRUE.equals(s.getPaid()))
                .filter(s -> s.getToUser().getUserId().equals(userId))
                .map(Settlement::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return owed.add(receivedViaSettlements).subtract(owes).subtract(paidViaSettlements).doubleValue();
    }

    // ----------------- HELPER: MAP GROUP TO RESPONSE DTO -----------------
    private GroupResponseDTO mapGroupToResponseDTO(Group group) {
        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        List<Expense> expenses = expenseRepository.findByGroupIdExplicit(group.getGroupId());
        
        BigDecimal totalSpent = expenses.stream()
                .map(Expense::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return GroupResponseDTO.builder()
                .groupId(group.getGroupId())
                .groupName(group.getGroupName())
                .description(group.getDescription())
                .createdAt(group.getCreatedAt())
                .groupMembers(mapGroupMembersToDTO(members))
                .expenses(mapExpensesToDTO(expenses))
                .totalSpent(totalSpent.doubleValue())
                .build();
    }

    // ----------------- HELPER: MAP GROUP MEMBERS TO DTO -----------------
    private List<GroupMemberResponseDTO> mapGroupMembersToDTO(List<GroupMember> members) {
        return members.stream()
                .map(member -> {
                    Double balance = calculateMemberBalance(member);
                    
                    return GroupMemberResponseDTO.builder()
                            .id(member.getId())
                            .user(UserResponseDTO.builder()
                                    .userId(member.getUser().getUserId())
                                    .name(member.getUser().getName())
                                    .email(member.getUser().getEmail())
                                    .build())
                            .groupId(member.getGroup().getGroupId())
                            .email(member.getEmail())
                            .balance(balance)
                            .build();
                })
                .collect(Collectors.toList());
    }

    // ----------------- HELPER: MAP EXPENSES TO DTO -----------------
    private List<ExpenseResponseDTO> mapExpensesToDTO(List<Expense> expenses) {
        return expenses.stream()
                .map(expense -> {
                    List<ExpenseSplit> splits = expenseSplitRepository.findByExpense_ExpenseId(expense.getExpenseId());
                    return ExpenseResponseDTO.builder()
                            .expenseId(expense.getExpenseId())
                            .groupId(expense.getGroup().getGroupId())
                            .description(expense.getDescription())
                            .amount(expense.getAmount())
                            .paidBy(UserResponseDTO.builder()
                                    .userId(expense.getPaidBy().getUserId())
                                    .name(expense.getPaidBy().getName())
                                    .email(expense.getPaidBy().getEmail())
                                    .build())
                            .category(expense.getCategory())
                            .splitType(expense.getSplitType())
                            .splits(splits.stream()
                                    .map(s -> new ExpenseSplitResponseDTO(
                                            s.getUser().getUserId(),
                                            s.getUser().getName(),
                                            s.getAmount()))
                                    .collect(Collectors.toList()))
                            .build();
                })
                .collect(Collectors.toList());
    }

    // ----------------- ADD MEMBER TO GROUP -----------------
    @Transactional
    public GroupMemberResponseDTO addMemberToGroup(Long groupId, String email) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));
        
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        // Check if user is already in group
        boolean alreadyMember = groupMemberRepository.findByGroup(group).stream()
                .anyMatch(member -> member.getUser().getUserId().equals(user.getUserId()));
        
        if (alreadyMember) {
            throw new RuntimeException("User is already a member of this group");
        }

        GroupMember member = GroupMember.builder()
                .group(group)
                .user(user)
                .email(email)
                .build();
        member = groupMemberRepository.save(member);

        Double balance = calculateMemberBalance(member);

        return GroupMemberResponseDTO.builder()
                .id(member.getId())
                .user(UserResponseDTO.builder()
                        .userId(user.getUserId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .build())
                .groupId(groupId)
                .email(email)
                .balance(balance)
                .build();
    }
}