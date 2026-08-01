package com.hospital.leave.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class LeaveReviewDto {
    @NotNull
    private boolean approved;
    private String comment;
}
