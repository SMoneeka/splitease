package com.SpringBootProject.SplitEase.Repository;

import com.SpringBootProject.SplitEase.Entities.Expense;
import com.SpringBootProject.SplitEase.Entities.Group;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    List<Expense> findByGroup_GroupId(Long groupId);
    List<Expense> findByGroup(Group group);
    List<Expense> findByPaidBy_UserId(Long userId);
    
    // Group-specific query for better performance
    @Query("SELECT e FROM Expense e WHERE e.group.groupId = :groupId AND e.paidBy.userId = :userId")
    List<Expense> findByGroupIdAndPaidByUserId(@Param("groupId") Long groupId, @Param("userId") Long userId);
    
    // Explicit group-specific query to ensure no cross-group leakage
    @Query("SELECT e FROM Expense e WHERE e.group.groupId = :groupId")
    List<Expense> findByGroupIdExplicit(@Param("groupId") Long groupId);
    List<Expense> findTop10ByGroup_GroupIdOrderByExpenseIdDesc(Long groupId);
    // Get recent expenses from multiple groups
List<Expense> findTop5ByGroup_GroupIdInOrderByExpenseIdDesc(List<Long> groupIds);
}
