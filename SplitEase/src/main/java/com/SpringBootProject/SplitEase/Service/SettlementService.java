package com.SpringBootProject.SplitEase.Service;

import com.SpringBootProject.SplitEase.DTO.SettlementDTO;
import com.SpringBootProject.SplitEase.DTO.SettlementResponseDTO;
import com.SpringBootProject.SplitEase.Entities.*;
import com.SpringBootProject.SplitEase.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SettlementService {

    private final GroupRepository groupRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final SettlementRepository settlementRepository;
    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final UserRepository userRepository; // ✅ ADD THIS!

    @Transactional
    public SettlementResponseDTO settleGroup(Long groupId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new RuntimeException("Group not found"));

        // Clear existing settlements for this group
        settlementRepository.deleteByGroup(group);
        
        // Calculate net balances for each user
        Map<Long, BigDecimal> netBalances = calculateNetBalances(groupId);
        
        // Apply greedy algorithm to find minimal transactions
        List<SettlementDTO> settlements = calculateMinimalTransactions(netBalances, group);
        
        // Save settlements to database - WITH PROPER USER ENTITIES
        List<Settlement> settlementsToSave = settlements.stream()
                .map(dto -> {
                    User fromUser = userRepository.findById(dto.getFromUserId())
                            .orElseThrow(() -> new RuntimeException("From user not found"));
                    User toUser = userRepository.findById(dto.getToUserId())
                            .orElseThrow(() -> new RuntimeException("To user not found"));
                    
                    return Settlement.builder()
                            .group(group)
                            .fromUser(fromUser) // ✅ ACTUAL ENTITY
                            .toUser(toUser)     // ✅ ACTUAL ENTITY
                            .amount(dto.getAmount())
                            .paid(false)
                            .build();
                })
                .collect(Collectors.toList());
                        
        settlementRepository.saveAll(settlementsToSave);

        return SettlementResponseDTO.builder()
                .groupId(groupId)
                .settlements(settlements)
                .build();
    }

    /**
     * Calculate net balance for each user in the group
     * POSITIVE = they are OWED money (creditor)
     * NEGATIVE = they OWE money (debtor)
     */
    private Map<Long, BigDecimal> calculateNetBalances(Long groupId) {
        Map<Long, BigDecimal> netBalances = new HashMap<>();
        
        // Get all expenses for this group
        List<Expense> expenses = expenseRepository.findByGroupIdExplicit(groupId);
        
        // Initialize all group members with zero balance
        List<GroupMember> members = groupMemberRepository.findByGroup(Group.builder().groupId(groupId).build());
        members.forEach(member -> netBalances.put(member.getUser().getUserId(), BigDecimal.ZERO));
        
        // Calculate net balance: (amount paid) - (amount owed)
        for (Expense expense : expenses) {
            Long paidByUserId = expense.getPaidBy().getUserId();
            BigDecimal totalAmount = expense.getAmount();
            
            // Add to payer's balance (they paid this amount)
            netBalances.merge(paidByUserId, totalAmount, BigDecimal::add);
            
            // Subtract each person's share from their balance
            List<ExpenseSplit> splits = expenseSplitRepository.findByExpense_ExpenseId(expense.getExpenseId());
            for (ExpenseSplit split : splits) {
                Long userId = split.getUser().getUserId();
                BigDecimal share = split.getAmount();
                netBalances.merge(userId, share, BigDecimal::subtract);
            }
        }
        
        return netBalances;
    }

    /**
     * CORRECTED Greedy algorithm for minimal transactions
     */
    private List<SettlementDTO> calculateMinimalTransactions(Map<Long, BigDecimal> netBalances, Group group) {
        List<SettlementDTO> settlements = new ArrayList<>();
        
        // Separate creditors (positive balance) and debtors (negative balance)
        PriorityQueue<Balance> creditors = new PriorityQueue<>((a, b) -> b.amount.compareTo(a.amount));
        PriorityQueue<Balance> debtors = new PriorityQueue<>((a, b) -> b.amount.compareTo(a.amount));
        
        // Get user details for names
        Map<Long, User> userMap = new HashMap<>();
        List<GroupMember> members = groupMemberRepository.findByGroup(group);
        members.forEach(member -> userMap.put(member.getUser().getUserId(), member.getUser()));
        
        for (Map.Entry<Long, BigDecimal> entry : netBalances.entrySet()) {
            BigDecimal amount = entry.getValue();
            if (amount.compareTo(BigDecimal.ZERO) > 0) {
                creditors.offer(new Balance(entry.getKey(), amount));
            } else if (amount.compareTo(BigDecimal.ZERO) < 0) {
                // ✅ CORRECTED: Store as NEGATIVE value for debtors
                debtors.offer(new Balance(entry.getKey(), amount));
            }
        }
        
        // Settle debts using greedy algorithm
        while (!creditors.isEmpty() && !debtors.isEmpty()) {
            Balance maxCreditor = creditors.poll();
            Balance maxDebtor = debtors.poll();
            
            // ✅ CORRECTED: settlementAmount = min(creditor_amount, |debtor_amount|)
            BigDecimal settlementAmount = maxCreditor.amount.min(maxDebtor.amount.abs());
            
            // Create settlement
            settlements.add(SettlementDTO.builder()
                    .fromUserId(maxDebtor.userId)
                    .fromUserName(userMap.get(maxDebtor.userId).getName())
                    .toUserId(maxCreditor.userId)
                    .toUserName(userMap.get(maxCreditor.userId).getName())
                    .amount(settlementAmount)
                    .build());
            
            // Update remaining amounts
            BigDecimal remainingCreditor = maxCreditor.amount.subtract(settlementAmount);
            BigDecimal remainingDebtor = maxDebtor.amount.add(settlementAmount); // Since debtor amount is negative
            
            if (remainingCreditor.compareTo(BigDecimal.ZERO) > 0) {
                creditors.offer(new Balance(maxCreditor.userId, remainingCreditor));
            }
            if (remainingDebtor.compareTo(BigDecimal.ZERO) < 0) {
                debtors.offer(new Balance(maxDebtor.userId, remainingDebtor));
            }
        }
        
        return settlements;
    }
    
    // Helper class for balance tracking
    private static class Balance {
        Long userId;
        BigDecimal amount;
        
        Balance(Long userId, BigDecimal amount) {
            this.userId = userId;
            this.amount = amount;
        }
    }

    @Transactional
    public void markAsPaid(Long settlementId) {
    Settlement settlement = settlementRepository.findById(settlementId)
            .orElseThrow(() -> new RuntimeException("Settlement not found"));
    
    settlement.setPaid(true);
    settlementRepository.save(settlement);
}
}