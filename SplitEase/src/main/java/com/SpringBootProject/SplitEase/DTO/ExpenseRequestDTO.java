package com.SpringBootProject.SplitEase.DTO;

import com.SpringBootProject.SplitEase.Entities.Expense;
import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseRequestDTO {
    private Long groupId;
    private String description;
    private BigDecimal amount;
    private Long paidByUserId;
    private String category;
    private Expense.SplitType splitType; // EQUAL or CUSTOM

    // Only required if splitType == CUSTOM
    private List<ExpenseSplitRequestDTO> splits;
}

