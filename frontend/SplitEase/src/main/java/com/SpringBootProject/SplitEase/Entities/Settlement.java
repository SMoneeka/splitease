package com.SpringBootProject.SplitEase.Entities;

import lombok.*;
import jakarta.persistence.*;
import java.math.BigDecimal;


@Entity
@Table(name = "settlements",schema = "splitease")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Settlement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long settlementId;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    @ManyToOne
    @JoinColumn(name = "from_user", nullable = false)
    private User fromUser;

    @ManyToOne
    @JoinColumn(name = "to_user", nullable = false)
    private User toUser;

    private BigDecimal amount;

    private Boolean paid;
}
