package com.hospital.leave.repository;

import com.hospital.leave.entity.LeaveBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {
    Optional<LeaveBalance> findByEmployeeIdAndLeaveTypeIdAndLeaveYear(Long employeeId, Long leaveTypeId, Integer leaveYear);
    List<LeaveBalance> findByEmployeeIdAndLeaveYear(Long employeeId, Integer leaveYear);
}
