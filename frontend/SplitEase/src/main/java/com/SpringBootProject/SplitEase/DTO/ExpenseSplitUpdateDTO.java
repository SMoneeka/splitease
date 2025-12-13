package com.SpringBootProject.SplitEase.DTO;

import lombok.*;
import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseSplitUpdateDTO implements BaseSplitDTO {
    private Long splitId; // for existing splits
    private Long userId;
    private BigDecimal amount;

    @Override
    public Long getUserId() {
        return this.userId;
    }

    @Override
    public BigDecimal getAmount() {
        return this.amount;
    }
}
