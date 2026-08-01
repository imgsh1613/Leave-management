package com.hospital.leave.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "leave_balances",
       uniqueConstraints = @UniqueConstraint(columnNames = {"employee_id", "leave_type_id", "leave_year"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class LeaveBalance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnoreProperties({"leaveRequests", "leaveBalances", "manager", "user", "department"})
    private Employee employee;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "leave_type_id", nullable = false)
    @ToString.Exclude
    @EqualsAndHashCode.Exclude
    @JsonIgnoreProperties({"leaveRequests", "leaveBalances"})
    private LeaveType leaveType;

    @Column(name = "leave_year", nullable = false)
    private Integer leaveYear;

    @Column(nullable = false)
    private Double totalDays;

    @Column(nullable = false)
    @Builder.Default
    private Double usedDays = 0.0;

    public Double getRemainingDays() {
        return totalDays - usedDays;
    }

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
