package com.SpringBootProject.SplitEase.Repository;

import com.SpringBootProject.SplitEase.Entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface GroupRepository extends JpaRepository<Group, Long> {
}
