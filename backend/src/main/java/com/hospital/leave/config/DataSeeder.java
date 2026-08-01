package com.hospital.leave.config;

import com.hospital.leave.entity.*;
import com.hospital.leave.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final HolidayRepository holidayRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (roleRepository.count() > 0) {
            log.info("Database already seeded, skipping...");
            return;
        }

        log.info("Seeding initial data...");

        // 1. Create Roles
        Role adminRole = roleRepository.save(Role.builder().name(Role.ERole.ROLE_ADMIN).build());
        Role managerRole = roleRepository.save(Role.builder().name(Role.ERole.ROLE_MANAGER).build());
        Role employeeRole = roleRepository.save(Role.builder().name(Role.ERole.ROLE_EMPLOYEE).build());

        // 2. Create Departments
        Department hrDept = departmentRepository.save(Department.builder().name("Human Resources").description("HR Department").build());
        Department itDept = departmentRepository.save(Department.builder().name("Information Technology").description("IT Department").build());
        Department financeDept = departmentRepository.save(Department.builder().name("Finance").description("Finance Department").build());

        // 3. Create Leave Types
        LeaveType annual = leaveTypeRepository.save(LeaveType.builder().name("Annual Leave").description("Yearly paid leave").defaultDays(21).carryForward(true).build());
        LeaveType sick = leaveTypeRepository.save(LeaveType.builder().name("Sick Leave").description("Medical/health leave").defaultDays(14).carryForward(false).build());
        LeaveType casual = leaveTypeRepository.save(LeaveType.builder().name("Casual Leave").description("Personal casual leave").defaultDays(7).carryForward(false).build());
        List<LeaveType> leaveTypes = List.of(annual, sick, casual);

        // 4. Create Admin User
        User adminUser = userRepository.save(User.builder()
                .username("admin")
                .email("admin@hospital.com")
                .password(passwordEncoder.encode("admin@123"))
                .roles(Set.of(adminRole))
                .build());
        Employee adminEmp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP0001")
                .firstName("System")
                .lastName("Administrator")
                .designation("Administrator")
                .joiningDate(LocalDate.now())
                .department(hrDept)
                .user(adminUser)
                .build());

        // 5. Create Manager User
        User managerUser = userRepository.save(User.builder()
                .username("manager")
                .email("manager@hospital.com")
                .password(passwordEncoder.encode("manager@123"))
                .roles(Set.of(managerRole))
                .build());
        Employee managerEmp = employeeRepository.save(Employee.builder()
                .employeeCode("EMP0002")
                .firstName("John")
                .lastName("Manager")
                .designation("Team Lead")
                .joiningDate(LocalDate.of(2022, 1, 15))
                .department(itDept)
                .user(managerUser)
                .build());

        // 6. Create Employee Users
        User emp1User = userRepository.save(User.builder()
                .username("employee1")
                .email("employee1@hospital.com")
                .password(passwordEncoder.encode("employee@123"))
                .roles(Set.of(employeeRole))
                .build());
        Employee emp1 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP0003")
                .firstName("Jane")
                .lastName("Smith")
                .designation("Software Engineer")
                .joiningDate(LocalDate.of(2023, 3, 1))
                .department(itDept)
                .manager(managerEmp)
                .user(emp1User)
                .build());

        User emp2User = userRepository.save(User.builder()
                .username("employee2")
                .email("employee2@hospital.com")
                .password(passwordEncoder.encode("employee@123"))
                .roles(Set.of(employeeRole))
                .build());
        Employee emp2 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP0004")
                .firstName("Mike")
                .lastName("Johnson")
                .designation("Business Analyst")
                .joiningDate(LocalDate.of(2023, 6, 15))
                .department(financeDept)
                .manager(managerEmp)
                .user(emp2User)
                .build());

        // 7. Seed Leave Balances for current year
        int year = LocalDate.now().getYear();
        List<Employee> allEmployees = List.of(adminEmp, managerEmp, emp1, emp2);
        for (Employee emp : allEmployees) {
            for (LeaveType lt : leaveTypes) {
                leaveBalanceRepository.save(LeaveBalance.builder()
                        .employee(emp)
                        .leaveType(lt)
                        .leaveYear(year)
                        .totalDays((double) lt.getDefaultDays())
                        .usedDays(0.0)
                        .build());
            }
        }

        // 8. Seed Holidays for current year
        List<Holiday> holidays = Arrays.asList(
            Holiday.builder().name("New Year's Day").date(LocalDate.of(year, 1, 1)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Republic Day").date(LocalDate.of(year, 1, 26)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Holi").date(LocalDate.of(year, 3, 14)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Independence Day").date(LocalDate.of(year, 8, 15)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Gandhi Jayanti").date(LocalDate.of(year, 10, 2)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Diwali").date(LocalDate.of(year, 10, 20)).type(Holiday.HolidayType.PUBLIC).build(),
            Holiday.builder().name("Christmas").date(LocalDate.of(year, 12, 25)).type(Holiday.HolidayType.PUBLIC).build()
        );
        holidays.forEach(h -> {
            if (!holidayRepository.existsByDate(h.getDate())) {
                holidayRepository.save(h);
            }
        });

        log.info("✅ Data seeding complete!");
        log.info("=== DEMO ACCOUNTS ===");
        log.info("Admin    -> username: admin,     password: admin@123");
        log.info("Manager  -> username: manager,   password: manager@123");
        log.info("Employee -> username: employee1, password: employee@123");
        log.info("Employee -> username: employee2, password: employee@123");
    }
}
