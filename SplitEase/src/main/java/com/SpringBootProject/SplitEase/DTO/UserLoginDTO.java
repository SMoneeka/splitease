package com.SpringBootProject.SplitEase.DTO;



import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserLoginDTO {

    private String email;

    private String password;
}
