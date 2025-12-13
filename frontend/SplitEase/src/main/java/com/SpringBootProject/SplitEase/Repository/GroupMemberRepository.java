package com.SpringBootProject.SplitEase.Repository;

import com.SpringBootProject.SplitEase.Entities.GroupMember;
import com.SpringBootProject.SplitEase.Entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GroupMemberRepository extends JpaRepository<GroupMember, Long> {
    // for expense splits
    List<GroupMember> findByGroup(Group group);

    // for fetching groups a user belongs to
    List<GroupMember> findByEmail(String email);
    
    // for fetching groups by user ID
    List<GroupMember> findByUser_UserId(Long userId);
    
}




