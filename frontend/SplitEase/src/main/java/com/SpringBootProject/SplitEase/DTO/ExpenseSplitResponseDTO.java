
package com.SpringBootProject.SplitEase.DTO;

import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseSplitResponseDTO {
    private Long userId;
    private String userName; // optional, for display
    private BigDecimal amount;
}
