package com.SpringBootProject.SplitEase.Service;

import com.SpringBootProject.SplitEase.DTO.*;
import com.SpringBootProject.SplitEase.Entities.*;
import com.SpringBootProject.SplitEase.Repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final ExpenseSplitRepository expenseSplitRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;

    // ----------------- CREATE EXPENSE -----------------
    @Transactional
    public ExpenseResponseDTO createExpense(ExpenseRequestDTO request) {
        Group group = groupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new RuntimeException("Group not found"));

        User paidBy = userRepository.findById(request.getPaidByUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Expense expense = Expense.builder()
                .group(group)
                .description(request.getDescription())
                .amount(request.getAmount())
                .paidBy(paidBy)
                .category(request.getCategory())
                .splitType(request.getSplitType())
                .build();

        expense = expenseRepository.save(expense);

        // Save splits (generic)
        List<ExpenseSplit> splits = saveSplits(expense, request.getSplitType(), request.getSplits());

        return mapToResponseDTO(expense, splits);
    }

    // ----------------- GET EXPENSE -----------------
    public ExpenseResponseDTO getExpense(Long expenseId) {
        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        List<ExpenseSplit> splits = expenseSplitRepository.findByExpense_ExpenseId(expenseId);
        return mapToResponseDTO(expense, splits);
    }

    // ----------------- UPDATE EXPENSE -----------------
    @Transactional
    public ExpenseResponseDTO updateExpense(ExpenseUpdateDTO request) {
        Expense expense = expenseRepository.findById(request.getExpenseId())
                .orElseThrow(() -> new RuntimeException("Expense not found"));

        expense.setDescription(request.getDescription());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setSplitType(request.getSplitType());

        User paidBy = userRepository.findById(request.getPaidByUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));
        expense.setPaidBy(paidBy);

        expense = expenseRepository.save(expense);

        // Delete old splits
        expenseSplitRepository.deleteByExpense_ExpenseId(expense.getExpenseId());

        // Save new splits (generic)
        List<ExpenseSplit> splits = saveSplits(expense, request.getSplitType(), request.getSplits());

        return mapToResponseDTO(expense, splits);
    }

    // ----------------- HELPER: SAVE SPLITS -----------------
    private <T extends BaseSplitDTO> List<ExpenseSplit> saveSplits(
            Expense expense,
            Expense.SplitType splitType,
            List<T> customSplits) {

        if (splitType == Expense.SplitType.EQUAL) {
            List<GroupMember> members = groupMemberRepository.findByGroup(expense.getGroup());
            BigDecimal equalShare = expense.getAmount()
                    .divide(BigDecimal.valueOf(members.size()), 2, RoundingMode.HALF_UP);

            return members.stream()
                    .map(m -> ExpenseSplit.builder()
                            .expense(expense)
                            .user(m.getUser())
                            .amount(equalShare)
                            .build())
                    .map(expenseSplitRepository::save)
                    .collect(Collectors.toList());

        } else { // CUSTOM split
            validateCustomSplits(expense.getAmount(), customSplits);

            return customSplits.stream()
                    .map(s -> {
                        User u = userRepository.findById(s.getUserId())
                                .orElseThrow(() -> new RuntimeException("User not found"));
                        return ExpenseSplit.builder()
                                .expense(expense)
                                .user(u)
                                .amount(s.getAmount())
                                .build();
                    })
                    .map(expenseSplitRepository::save)
                    .collect(Collectors.toList());
        }
    }

    // ----------------- VALIDATE CUSTOM SPLITS -----------------
    private <T extends BaseSplitDTO> void validateCustomSplits(BigDecimal totalAmount, List<T> splits) {
        BigDecimal sum = splits.stream()
                .map(BaseSplitDTO::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        if (sum.compareTo(totalAmount) != 0) {
            throw new RuntimeException("Custom splits do not sum up to the total expense amount.");
        }
    }

    // ----------------- MAPPER -----------------
    private ExpenseResponseDTO mapToResponseDTO(Expense expense, List<ExpenseSplit> splits) {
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
    }

    @Transactional
        public void deleteExpense(Long expenseId) {
    // First delete all splits associated with this expense
        expenseSplitRepository.deleteByExpense_ExpenseId(expenseId);
    
    // Then delete the expense
        expenseRepository.deleteById(expenseId);
}
}
