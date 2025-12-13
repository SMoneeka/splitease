// Response DTO for list of settlements
package com.SpringBootProject.SplitEase.DTO;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SettlementResponseDTO {
    private Long groupId;
    private List<SettlementDTO> settlements;
}
