package com.hospital.leave.service;

import com.hospital.leave.dto.LeaveRequestDto;
import com.hospital.leave.dto.LeaveReviewDto;
import com.hospital.leave.entity.*;
import com.hospital.leave.exception.BadRequestException;
import com.hospital.leave.exception.ResourceNotFoundException;
import com.hospital.leave.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final EmployeeRepository employeeRepository;
    private final HolidayRepository holidayRepository;

    @Transactional
    public LeaveRequest applyLeave(String username, LeaveRequestDto dto) {
        Employee employee = employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        LeaveType leaveType = leaveTypeRepository.findById(dto.getLeaveTypeId())
                .orElseThrow(() -> new ResourceNotFoundException("Leave type not found"));

        // Validate dates
        if (dto.getEndDate().isBefore(dto.getStartDate())) {
            throw new BadRequestException("End date cannot be before start date");
        }

        // Calculate working days (excluding weekends and holidays)
        int workingDays = calculateWorkingDays(dto.getStartDate(), dto.getEndDate());
        if (workingDays <= 0) {
            throw new BadRequestException("Selected dates fall entirely on weekends or holidays");
        }

        // Check for overlapping leaves
        List<LeaveRequest> overlapping = leaveRequestRepository.findOverlappingLeaves(
                employee.getId(), dto.getStartDate(), dto.getEndDate());
        if (!overlapping.isEmpty()) {
            throw new BadRequestException("You already have a leave request overlapping with the selected dates");
        }

        // Check leave balance
        int year = dto.getStartDate().getYear();
        LeaveBalance balance = leaveBalanceRepository
                .findByEmployeeIdAndLeaveTypeIdAndLeaveYear(employee.getId(), leaveType.getId(), year)
                .orElseThrow(() -> new BadRequestException(
                        "No leave balance found for " + leaveType.getName() + " in year " + year));

        if (balance.getRemainingDays() < workingDays) {
            throw new BadRequestException(
                    "Insufficient leave balance. Available: " + balance.getRemainingDays() +
                    " days, Requested: " + workingDays + " days");
        }

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .leaveType(leaveType)
                .startDate(dto.getStartDate())
                .endDate(dto.getEndDate())
                .totalDays(workingDays)
                .reason(dto.getReason())
                .status(LeaveRequest.LeaveStatus.PENDING)
                .build();

        return leaveRequestRepository.save(leaveRequest);
    }

    @Transactional
    public LeaveRequest reviewLeave(Long leaveId, String managerUsername, LeaveReviewDto dto) {
        Employee manager = employeeRepository.findByUsername(managerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));

        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with id: " + leaveId));

        if (leaveRequest.getStatus() != LeaveRequest.LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request has already been " + leaveRequest.getStatus().name().toLowerCase());
        }

        if (dto.isApproved()) {
            leaveRequest.setStatus(LeaveRequest.LeaveStatus.APPROVED);
            // Deduct from balance
            int year = leaveRequest.getStartDate().getYear();
            LeaveBalance balance = leaveBalanceRepository
                    .findByEmployeeIdAndLeaveTypeIdAndLeaveYear(
                            leaveRequest.getEmployee().getId(),
                            leaveRequest.getLeaveType().getId(), year)
                    .orElseThrow(() -> new ResourceNotFoundException("Leave balance not found"));
            balance.setUsedDays(balance.getUsedDays() + leaveRequest.getTotalDays());
            leaveBalanceRepository.save(balance);
        } else {
            leaveRequest.setStatus(LeaveRequest.LeaveStatus.REJECTED);
        }

        leaveRequest.setManagerComment(dto.getComment());
        leaveRequest.setReviewedBy(manager);
        leaveRequest.setReviewedAt(LocalDateTime.now());

        return leaveRequestRepository.save(leaveRequest);
    }

    @Transactional
    public LeaveRequest cancelLeave(Long leaveId, String username) {
        Employee employee = employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        LeaveRequest leaveRequest = leaveRequestRepository.findById(leaveId)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found"));

        if (!leaveRequest.getEmployee().getId().equals(employee.getId())) {
            throw new BadRequestException("You can only cancel your own leave requests");
        }
        if (leaveRequest.getStatus() == LeaveRequest.LeaveStatus.CANCELLED) {
            throw new BadRequestException("Leave request is already cancelled");
        }
        if (leaveRequest.getStartDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Cannot cancel a leave that has already started");
        }

        // Restore balance if it was approved
        if (leaveRequest.getStatus() == LeaveRequest.LeaveStatus.APPROVED) {
            int year = leaveRequest.getStartDate().getYear();
            leaveBalanceRepository
                    .findByEmployeeIdAndLeaveTypeIdAndLeaveYear(
                            employee.getId(), leaveRequest.getLeaveType().getId(), year)
                    .ifPresent(balance -> {
                        balance.setUsedDays(Math.max(0, balance.getUsedDays() - leaveRequest.getTotalDays()));
                        leaveBalanceRepository.save(balance);
                    });
        }

        leaveRequest.setStatus(LeaveRequest.LeaveStatus.CANCELLED);
        return leaveRequestRepository.save(leaveRequest);
    }

    public List<LeaveRequest> getMyLeaves(String username) {
        Employee employee = employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        return leaveRequestRepository.findByEmployeeIdOrderByCreatedAtDesc(employee.getId());
    }

    public List<LeaveBalance> getMyBalance(String username) {
        Employee employee = employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));
        int year = LocalDate.now().getYear();
        return leaveBalanceRepository.findByEmployeeIdAndLeaveYear(employee.getId(), year);
    }

    public List<LeaveRequest> getPendingForManager(String managerUsername) {
        Employee manager = employeeRepository.findByUsername(managerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
        return leaveRequestRepository.findByEmployeeManagerIdAndStatusOrderByCreatedAtDesc(
                manager.getId(), LeaveRequest.LeaveStatus.PENDING);
    }

    public List<LeaveRequest> getAllForManager(String managerUsername) {
        Employee manager = employeeRepository.findByUsername(managerUsername)
                .orElseThrow(() -> new ResourceNotFoundException("Manager not found"));
        return leaveRequestRepository.findByEmployeeManagerIdOrderByCreatedAtDesc(manager.getId());
    }

    private int calculateWorkingDays(LocalDate start, LocalDate end) {
        List<LocalDate> holidays = holidayRepository.findByDateBetween(start, end)
                .stream().map(Holiday::getDate).toList();
        int count = 0;
        LocalDate current = start;
        while (!current.isAfter(end)) {
            DayOfWeek day = current.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY
                    && !holidays.contains(current)) {
                count++;
            }
            current = current.plusDays(1);
        }
        return count;
    }
}
