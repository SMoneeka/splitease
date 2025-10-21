package com.SpringBootProject.SplitEase.DTO;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupMemberResponseDTO {
    private Long id;
    private UserResponseDTO user;   // Member's user details
    private Long groupId;           // Optional: reference to parent group id
    private String email;
    private Double balance;
}
