package com.SpringBootProject.SplitEase.Controller;

import com.SpringBootProject.SplitEase.DTO.*;
import com.SpringBootProject.SplitEase.Service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;

    // -------- GET EXPENSE --------
    @GetMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponseDTO> getExpense(@PathVariable Long expenseId) {
        try {
            ExpenseResponseDTO expense = expenseService.getExpense(expenseId);
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // -------- UPDATE EXPENSE --------
    @PutMapping("/{expenseId}")
    public ResponseEntity<ExpenseResponseDTO> updateExpense(
            @PathVariable Long expenseId,
            @RequestBody ExpenseUpdateDTO request) {
        
        try {
            // Ensure request.expenseId matches path variable
            request.setExpenseId(expenseId);
            ExpenseResponseDTO updatedExpense = expenseService.updateExpense(request);
            return ResponseEntity.ok(updatedExpense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // -------- CREATE EXPENSE --------
    @PostMapping
    public ResponseEntity<ExpenseResponseDTO> createExpense(@RequestBody ExpenseRequestDTO request) {
        try {
            ExpenseResponseDTO expense = expenseService.createExpense(request);
            return ResponseEntity.ok(expense);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{expenseId}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long expenseId) {
    try {
        expenseService.deleteExpense(expenseId);
        return ResponseEntity.ok().build();
    } catch (RuntimeException e) {
        return ResponseEntity.notFound().build();
    }
}
}