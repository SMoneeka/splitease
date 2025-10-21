package com.SpringBootProject.SplitEase.DTO;

import com.SpringBootProject.SplitEase.Entities.Expense;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseResponseDTO {
    private Long expenseId;
    private Long groupId;
    private String description;
    private BigDecimal amount;
    private UserResponseDTO paidBy; // Changed from paidByUserId to paidBy User object
    private String category;
    private Expense.SplitType splitType;

    private List<ExpenseSplitResponseDTO> splits;
}
