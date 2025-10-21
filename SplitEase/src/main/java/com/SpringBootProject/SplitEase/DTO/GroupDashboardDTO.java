package com.SpringBootProject.SplitEase.DTO;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupDashboardDTO {
    private GroupResponseDTO groupDetails;
    private List<ExpenseResponseDTO> recentExpenses;
    private List<GroupMemberBalanceDTO> memberBalances;
    private List<SettlementDTO> pendingSettlements;
}