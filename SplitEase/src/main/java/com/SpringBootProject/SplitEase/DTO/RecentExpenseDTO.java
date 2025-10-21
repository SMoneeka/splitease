package com.SpringBootProject.SplitEase.DTO;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RecentExpenseDTO {
    private Long expenseId;
    private String description;
    private Double amount;
    private Long groupId;
    private String groupName;
    private String date; // Format: "2024-01-15"
    private String paidByUserName;
}
