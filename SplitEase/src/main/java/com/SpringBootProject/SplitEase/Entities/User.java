package com.SpringBootProject.SplitEase.Entities;

import lombok.*;
import jakarta.persistence.*;
// import java.time.LocalDateTime;

@Entity
@Table(name = "users",schema = "splitease")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private String name;

    private String email;

    private String passwordHash;
}
