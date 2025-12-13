package com.SpringBootProject.SplitEase.Entities;

import lombok.*;
import jakarta.persistence.*;
import java.math.BigDecimal;


@Entity
@Table(name = "expenses",schema = "splitease")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Expense {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long expenseId;

    @ManyToOne
    @JoinColumn(name = "group_id", nullable = false)
    private Group group;

    private String description;

    private BigDecimal amount;

    @ManyToOne
    @JoinColumn(name = "paid_by", nullable = false)
    private User paidBy;

    private String category;

    @Enumerated(EnumType.STRING)
    private SplitType splitType; // EQUAL,CUSTOM



    public enum SplitType {
        EQUAL,
        CUSTOM
    }
}
