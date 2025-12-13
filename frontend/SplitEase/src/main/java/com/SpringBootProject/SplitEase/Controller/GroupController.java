package com.SpringBootProject.SplitEase.Controller;

import com.SpringBootProject.SplitEase.DTO.*;
import com.SpringBootProject.SplitEase.Service.GroupService;
import com.SpringBootProject.SplitEase.Service.SettlementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
@RequiredArgsConstructor
public class GroupController {

    private final GroupService groupService;
    private final SettlementService settlementService;

    // -------- CREATE GROUP --------
    @PostMapping
    public ResponseEntity<GroupResponseDTO> createGroup(
            @RequestBody GroupRequestDTO dto,
            @RequestHeader("User-Id") Long creatorUserId) {
        try {
            GroupResponseDTO group = groupService.createGroup(dto, creatorUserId);
            return ResponseEntity.ok(group);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // -------- GET ALL GROUPS FOR USER --------
    @GetMapping
    public ResponseEntity<List<GroupResponseDTO>> getAllGroups(@RequestParam Long userId) {
        try {
            List<GroupResponseDTO> groups = groupService.getAllGroupsByUserId(userId);
            return ResponseEntity.ok(groups);
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // -------- GET USER GROUPS SUMMARY --------
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<GroupSummaryDTO>> getUserGroups(@PathVariable Long userId) {
        try {
            List<GroupSummaryDTO> groups = groupService.getUserGroupsWithSummary(userId);
            return ResponseEntity.ok(groups);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    // -------- GET GROUP BY ID --------
    @GetMapping("/{groupId}")
    public ResponseEntity<GroupResponseDTO> getGroupById(@PathVariable Long groupId) {
        try {
            GroupResponseDTO group = groupService.getGroupById(groupId);
            return ResponseEntity.ok(group);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // -------- GET GROUP DASHBOARD (MISSING ENDPOINT) --------
    @GetMapping("/{groupId}/dashboard")
    public ResponseEntity<GroupDashboardDTO> getGroupDashboard(@PathVariable Long groupId) {
        try {
            GroupDashboardDTO dashboard = groupService.getGroupDashboard(groupId);
            return ResponseEntity.ok(dashboard);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // -------- ADD MEMBER TO GROUP --------
    @PostMapping("/{groupId}/members")
    public ResponseEntity<GroupMemberResponseDTO> addMemberToGroup(
            @PathVariable Long groupId, 
            @RequestParam String email) {
        try {
            GroupMemberResponseDTO member = groupService.addMemberToGroup(groupId, email);
            return ResponseEntity.ok(member);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // -------- SETTLE GROUP --------
    @PostMapping("/{groupId}/settle")
    public ResponseEntity<SettlementResponseDTO> settle(@PathVariable Long groupId) {
        try {
            SettlementResponseDTO settlement = settlementService.settleGroup(groupId);
            return ResponseEntity.ok(settlement);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}