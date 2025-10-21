package com.SpringBootProject.SplitEase.Repository;


import com.SpringBootProject.SplitEase.Entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // Check if a user with this email already exists
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}
