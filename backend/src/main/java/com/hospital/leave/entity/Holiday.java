package com.hospital.leave.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "holidays")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Holiday {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private LocalDate date;

    private String description;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private HolidayType type = HolidayType.PUBLIC;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum HolidayType {
        PUBLIC, RESTRICTED, OPTIONAL
    }
}
