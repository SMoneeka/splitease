package com.SpringBootProject.SplitEase.DTO;



import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserRegisterDTO {

    private String name;

    private String email;

    private String password;
}
