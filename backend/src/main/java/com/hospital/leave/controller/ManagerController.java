package com.hospital.leave.controller;

import com.hospital.leave.dto.ApiResponse;
import com.hospital.leave.dto.LeaveReviewDto;
import com.hospital.leave.entity.LeaveRequest;
import com.hospital.leave.service.LeaveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/manager")
@RequiredArgsConstructor
public class ManagerController {

    private final LeaveService leaveService;

    /**
     * GET /api/manager/leaves/pending
     * Get all pending leave requests for manager's team
     */
    @GetMapping("/leaves/pending")
    public ResponseEntity<List<LeaveRequest>> getPendingLeaves(Authentication auth) {
        return ResponseEntity.ok(leaveService.getPendingForManager(auth.getName()));
    }

    /**
     * GET /api/manager/leaves
     * Get all leave requests for manager's team
     */
    @GetMapping("/leaves")
    public ResponseEntity<List<LeaveRequest>> getAllLeaves(Authentication auth) {
        return ResponseEntity.ok(leaveService.getAllForManager(auth.getName()));
    }

    /**
     * PUT /api/manager/approve/{id}
     * Approve or reject a leave request
     */
    @PutMapping("/approve/{id}")
    public ResponseEntity<ApiResponse> reviewLeave(@PathVariable Long id,
                                                    @Valid @RequestBody LeaveReviewDto dto,
                                                    Authentication auth) {
        LeaveRequest reviewed = leaveService.reviewLeave(id, auth.getName(), dto);
        String action = reviewed.getStatus() == LeaveRequest.LeaveStatus.APPROVED ? "approved" : "rejected";
        return ResponseEntity.ok(new ApiResponse(true, "Leave request " + action + " successfully", reviewed));
    }
}
