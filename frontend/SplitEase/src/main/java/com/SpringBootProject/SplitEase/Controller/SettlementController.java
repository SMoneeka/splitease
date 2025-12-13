package com.SpringBootProject.SplitEase.Controller;

import com.SpringBootProject.SplitEase.DTO.SettlementResponseDTO;
import com.SpringBootProject.SplitEase.Service.SettlementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settlements")
@RequiredArgsConstructor
public class SettlementController {

    private final SettlementService settlementService;

    @PostMapping("/{groupId}/calculate")
    public ResponseEntity<SettlementResponseDTO> calculateSettlements(@PathVariable Long groupId) {
        return ResponseEntity.ok(settlementService.settleGroup(groupId));
    }

    @PutMapping("/{settlementId}/mark-paid")
    public ResponseEntity<Void> markSettlementAsPaid(@PathVariable Long settlementId) {
        try {
            settlementService.markAsPaid(settlementId);
            return ResponseEntity.ok().build();
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }
}
