package com.SpringBootProject.SplitEase.DTO;

import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupResponseDTO {
    private Long groupId;
    private String groupName;
    private String description;
    private LocalDateTime createdAt;
    private List<GroupMemberResponseDTO> groupMembers;
    private List<ExpenseResponseDTO> expenses;
    private Double totalSpent;
}
