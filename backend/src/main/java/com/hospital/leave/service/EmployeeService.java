package com.hospital.leave.service;

import com.hospital.leave.entity.Employee;
import com.hospital.leave.exception.ResourceNotFoundException;
import com.hospital.leave.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;

    public Employee getProfile(String username) {
        return employeeRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found"));
    }

    public Employee getById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }

    public List<Employee> getAllActive() {
        return employeeRepository.findByActiveTrue();
    }

    @Transactional
    public Employee update(Long id, Employee updatedEmployee) {
        Employee employee = getById(id);
        employee.setFirstName(updatedEmployee.getFirstName());
        employee.setLastName(updatedEmployee.getLastName());
        employee.setPhone(updatedEmployee.getPhone());
        employee.setAddress(updatedEmployee.getAddress());
        employee.setDateOfBirth(updatedEmployee.getDateOfBirth());
        employee.setDesignation(updatedEmployee.getDesignation());
        employee.setGender(updatedEmployee.getGender());
        return employeeRepository.save(employee);
    }

    @Transactional
    public void deactivate(Long id) {
        Employee employee = getById(id);
        employee.setActive(false);
        employeeRepository.save(employee);
    }

    @Transactional
    public Employee assignManager(Long employeeId, Long managerId) {
        Employee employee = getById(employeeId);
        Employee manager = getById(managerId);
        employee.setManager(manager);
        return employeeRepository.save(employee);
    }
}
