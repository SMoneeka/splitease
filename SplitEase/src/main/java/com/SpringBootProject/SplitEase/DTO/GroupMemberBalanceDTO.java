
package com.SpringBootProject.SplitEase.DTO;

import lombok.*;
import java.util.List;
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupMemberBalanceDTO {
    private UserResponseDTO user;
    private Double balance;
}