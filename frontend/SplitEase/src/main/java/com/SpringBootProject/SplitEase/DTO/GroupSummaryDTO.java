package com.SpringBootProject.SplitEase.DTO;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupSummaryDTO {
    private Long groupId;
    private String groupName;
    private String description;
    private Long memberCount;
    private Double totalSpent;
    private Double yourBalance;
}