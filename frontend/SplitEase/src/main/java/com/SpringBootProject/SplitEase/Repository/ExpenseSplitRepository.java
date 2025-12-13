package com.SpringBootProject.SplitEase.Repository;

import com.SpringBootProject.SplitEase.Entities.ExpenseSplit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ExpenseSplitRepository extends JpaRepository<ExpenseSplit, Long> {
    List<ExpenseSplit> findByExpense_ExpenseId(Long expenseId);
    void deleteByExpense_ExpenseId(Long expenseId);
    List<ExpenseSplit> findByUser_UserId(Long userId);
    
    // Group-specific queries for better performance
    @Query("SELECT es FROM ExpenseSplit es WHERE es.expense.group.groupId = :groupId AND es.user.userId = :userId")
    List<ExpenseSplit> findByGroupIdAndUserId(@Param("groupId") Long groupId, @Param("userId") Long userId);
}
