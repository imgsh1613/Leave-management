package com.hospital.leave.controller;

import com.hospital.leave.dto.ApiResponse;
import com.hospital.leave.entity.*;
import com.hospital.leave.exception.BadRequestException;
import com.hospital.leave.exception.ResourceNotFoundException;
import com.hospital.leave.repository.*;
import com.hospital.leave.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final EmployeeService employeeService;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final HolidayRepository holidayRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;

    // =================== EMPLOYEE MANAGEMENT ===================

    @GetMapping("/employees")
    public ResponseEntity<List<Employee>> getAllEmployees() {
        return ResponseEntity.ok(employeeService.getAllActive());
    }

    @GetMapping("/employees/{id}")
    public ResponseEntity<Employee> getEmployee(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.getById(id));
    }

    @PutMapping("/employees/{id}")
    public ResponseEntity<Employee> updateEmployee(@PathVariable Long id,
                                                    @RequestBody Employee employee) {
        return ResponseEntity.ok(employeeService.update(id, employee));
    }

    @DeleteMapping("/employees/{id}")
    public ResponseEntity<ApiResponse> deactivateEmployee(@PathVariable Long id) {
        employeeService.deactivate(id);
        return ResponseEntity.ok(new ApiResponse(true, "Employee deactivated successfully"));
    }

    @PutMapping("/employees/{employeeId}/assign-manager/{managerId}")
    public ResponseEntity<Employee> assignManager(@PathVariable Long employeeId,
                                                   @PathVariable Long managerId) {
        return ResponseEntity.ok(employeeService.assignManager(employeeId, managerId));
    }

    // =================== DEPARTMENT MANAGEMENT ===================

    @GetMapping("/departments")
    public ResponseEntity<List<Department>> getDepartments() {
        return ResponseEntity.ok(departmentRepository.findAll());
    }

    @PostMapping("/departments")
    public ResponseEntity<Department> createDepartment(@RequestBody Department department) {
        if (departmentRepository.existsByName(department.getName())) {
            throw new BadRequestException("Department already exists: " + department.getName());
        }
        return ResponseEntity.ok(departmentRepository.save(department));
    }

    @PutMapping("/departments/{id}")
    public ResponseEntity<Department> updateDepartment(@PathVariable Long id,
                                                        @RequestBody Department updated) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
        dept.setName(updated.getName());
        dept.setDescription(updated.getDescription());
        return ResponseEntity.ok(departmentRepository.save(dept));
    }

    @DeleteMapping("/departments/{id}")
    public ResponseEntity<ApiResponse> deleteDepartment(@PathVariable Long id) {
        departmentRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Department deleted"));
    }

    // =================== LEAVE TYPES ===================

    @GetMapping("/leave-types")
    public ResponseEntity<List<LeaveType>> getLeaveTypes() {
        return ResponseEntity.ok(leaveTypeRepository.findAll());
    }

    @PostMapping("/leave-types")
    public ResponseEntity<LeaveType> createLeaveType(@RequestBody LeaveType leaveType) {
        if (leaveTypeRepository.existsByName(leaveType.getName())) {
            throw new BadRequestException("Leave type already exists: " + leaveType.getName());
        }
        return ResponseEntity.ok(leaveTypeRepository.save(leaveType));
    }

    @PutMapping("/leave-types/{id}")
    public ResponseEntity<LeaveType> updateLeaveType(@PathVariable Long id,
                                                      @RequestBody LeaveType updated) {
        LeaveType lt = leaveTypeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found"));
        lt.setName(updated.getName());
        lt.setDescription(updated.getDescription());
        lt.setDefaultDays(updated.getDefaultDays());
        lt.setActive(updated.isActive());
        lt.setCarryForward(updated.isCarryForward());
        return ResponseEntity.ok(leaveTypeRepository.save(lt));
    }

    @DeleteMapping("/leave-types/{id}")
    public ResponseEntity<ApiResponse> deleteLeaveType(@PathVariable Long id) {
        leaveTypeRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Leave type deleted"));
    }

    // =================== HOLIDAY MANAGEMENT ===================

    @GetMapping("/holidays")
    public ResponseEntity<List<Holiday>> getHolidays() {
        return ResponseEntity.ok(holidayRepository.findAll());
    }

    @PostMapping("/holidays")
    public ResponseEntity<Holiday> createHoliday(@RequestBody Holiday holiday) {
        if (holidayRepository.existsByDate(holiday.getDate())) {
            throw new BadRequestException("A holiday already exists on " + holiday.getDate());
        }
        return ResponseEntity.ok(holidayRepository.save(holiday));
    }

    @PutMapping("/holidays/{id}")
    public ResponseEntity<Holiday> updateHoliday(@PathVariable Long id,
                                                   @RequestBody Holiday updated) {
        Holiday holiday = holidayRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Holiday not found"));
        holiday.setName(updated.getName());
        holiday.setDate(updated.getDate());
        holiday.setDescription(updated.getDescription());
        holiday.setType(updated.getType());
        return ResponseEntity.ok(holidayRepository.save(holiday));
    }

    @DeleteMapping("/holidays/{id}")
    public ResponseEntity<ApiResponse> deleteHoliday(@PathVariable Long id) {
        holidayRepository.deleteById(id);
        return ResponseEntity.ok(new ApiResponse(true, "Holiday deleted"));
    }

    // =================== REPORTS ===================

    @GetMapping("/reports/leaves")
    public ResponseEntity<List<LeaveRequest>> getAllLeaveRequests() {
        return ResponseEntity.ok(leaveRequestRepository.findAll());
    }

    @GetMapping("/reports/leaves/pending")
    public ResponseEntity<List<LeaveRequest>> getPendingLeaves() {
        return ResponseEntity.ok(
                leaveRequestRepository.findByStatusOrderByCreatedAtDesc(LeaveRequest.LeaveStatus.PENDING));
    }
}
