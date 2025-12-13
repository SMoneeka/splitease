package com.SpringBootProject.SplitEase.DTO;

import lombok.*;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GroupRequestDTO {
    private String groupName;
    private String description;
    private List<String> memberEmails;
}