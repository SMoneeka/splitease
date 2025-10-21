package com.SpringBootProject.SplitEase.DTO;

import com.SpringBootProject.SplitEase.Entities.Expense;
import lombok.*;
import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseUpdateDTO {
    private Long expenseId; // which expense to update
    private String description;
    private BigDecimal amount;
    private Long paidByUserId;
    private String category;
    private Expense.SplitType splitType;

    // For CUSTOM update
    private List<ExpenseSplitUpdateDTO> splits;
}