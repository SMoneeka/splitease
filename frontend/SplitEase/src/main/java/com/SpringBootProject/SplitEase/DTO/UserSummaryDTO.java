package com.SpringBootProject.SplitEase.DTO;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserSummaryDTO {
    private Double totalBalance;           // Net balance across all groups
    private Double totalOwedToYou;         // Sum of positive balances
    private Double totalYouOwe;            // Sum of negative balances
    private Integer activeGroupsCount;
    private Double totalExpensesThisMonth;
    private List<RecentExpenseDTO> recentExpenses;
}
