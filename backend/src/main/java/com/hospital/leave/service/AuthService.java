package com.hospital.leave.service;

import com.hospital.leave.dto.JwtResponse;
import com.hospital.leave.dto.LoginRequest;
import com.hospital.leave.dto.RegisterRequest;
import com.hospital.leave.entity.Employee;
import com.hospital.leave.entity.Role;
import com.hospital.leave.entity.User;
import com.hospital.leave.exception.BadRequestException;
import com.hospital.leave.repository.EmployeeRepository;
import com.hospital.leave.repository.RoleRepository;
import com.hospital.leave.repository.UserRepository;
import com.hospital.leave.security.JwtUtils;
import com.hospital.leave.security.UserDetailsImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public JwtResponse login(LoginRequest loginRequest) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        loginRequest.getUsername(), loginRequest.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtils.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        return JwtResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .email(userDetails.getEmail())
                .roles(roles)
                .build();
    }

    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username is already taken!");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email is already in use!");
        }

        // Determine roles
        Set<Role> roles;
        if (request.getRoles() == null || request.getRoles().isEmpty()) {
            Role employeeRole = roleRepository.findByName(Role.ERole.ROLE_EMPLOYEE)
                    .orElseThrow(() -> new RuntimeException("Error: Role EMPLOYEE not found."));
            roles = Set.of(employeeRole);
        } else {
            roles = request.getRoles().stream()
                    .map(roleName -> switch (roleName.toLowerCase()) {
                        case "admin" -> roleRepository.findByName(Role.ERole.ROLE_ADMIN)
                                .orElseThrow(() -> new RuntimeException("Role ADMIN not found"));
                        case "manager" -> roleRepository.findByName(Role.ERole.ROLE_MANAGER)
                                .orElseThrow(() -> new RuntimeException("Role MANAGER not found"));
                        default -> roleRepository.findByName(Role.ERole.ROLE_EMPLOYEE)
                                .orElseThrow(() -> new RuntimeException("Role EMPLOYEE not found"));
                    })
                    .collect(Collectors.toSet());
        }

        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .roles(roles)
                .build();
        user = userRepository.save(user);

        // Auto-create employee record
        String empCode = "EMP" + String.format("%04d", userRepository.count());
        Employee employee = Employee.builder()
                .employeeCode(empCode)
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .designation("Staff")
                .joiningDate(LocalDate.now())
                .user(user)
                .build();
        employeeRepository.save(employee);
    }
}
