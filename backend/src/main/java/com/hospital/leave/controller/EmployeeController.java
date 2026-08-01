package com.hospital.leave.controller;

import com.hospital.leave.dto.ApiResponse;
import com.hospital.leave.dto.LeaveRequestDto;
import com.hospital.leave.entity.Employee;
import com.hospital.leave.entity.LeaveBalance;
import com.hospital.leave.entity.LeaveRequest;
import com.hospital.leave.entity.LeaveType;
import com.hospital.leave.repository.LeaveTypeRepository;
import com.hospital.leave.service.EmployeeService;
import com.hospital.leave.service.LeaveService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/employee")
@RequiredArgsConstructor
public class EmployeeController {

    private final EmployeeService employeeService;
    private final LeaveService leaveService;
    private final LeaveTypeRepository leaveTypeRepository;

    /**
     * GET /api/employee/profile
     * Get current employee's profile
     */
    @GetMapping("/profile")
    public ResponseEntity<Employee> getProfile(Authentication auth) {
        return ResponseEntity.ok(employeeService.getProfile(auth.getName()));
    }

    /**
     * PUT /api/employee/profile
     * Update own profile
     */
    @PutMapping("/profile")
    public ResponseEntity<Employee> updateProfile(Authentication auth,
                                                   @RequestBody Employee updated) {
        Employee current = employeeService.getProfile(auth.getName());
        return ResponseEntity.ok(employeeService.update(current.getId(), updated));
    }

    /**
     * POST /api/employee/apply-leave
     * Apply for a new leave
     */
    @PostMapping("/apply-leave")
    public ResponseEntity<ApiResponse> applyLeave(Authentication auth,
                                                    @Valid @RequestBody LeaveRequestDto dto) {
        LeaveRequest lr = leaveService.applyLeave(auth.getName(), dto);
        return ResponseEntity.ok(new ApiResponse(true, "Leave applied successfully! Request ID: " + lr.getId(), lr));
    }

    /**
     * GET /api/employee/leaves
     * Get all leaves for current employee
     */
    @GetMapping("/leaves")
    public ResponseEntity<List<LeaveRequest>> getMyLeaves(Authentication auth) {
        return ResponseEntity.ok(leaveService.getMyLeaves(auth.getName()));
    }

    /**
     * DELETE /api/employee/leave/{id}
     * Cancel a leave request
     */
    @DeleteMapping("/leave/{id}")
    public ResponseEntity<ApiResponse> cancelLeave(@PathVariable Long id, Authentication auth) {
        leaveService.cancelLeave(id, auth.getName());
        return ResponseEntity.ok(new ApiResponse(true, "Leave request cancelled successfully"));
    }

    /**
     * GET /api/employee/balance
     * Get leave balance for current year
     */
    @GetMapping("/balance")
    public ResponseEntity<List<LeaveBalance>> getBalance(Authentication auth) {
        return ResponseEntity.ok(leaveService.getMyBalance(auth.getName()));
    }

    /**
     * GET /api/employee/leave-types
     * Get all active leave types (accessible to all authenticated users for the dropdown)
     */
    @GetMapping("/leave-types")
    public ResponseEntity<List<LeaveType>> getLeaveTypes() {
        return ResponseEntity.ok(leaveTypeRepository.findByActiveTrue());
    }
}
