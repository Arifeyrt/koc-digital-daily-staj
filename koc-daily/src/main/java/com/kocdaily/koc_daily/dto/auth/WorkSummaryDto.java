package com.kocdaily.koc_daily.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class WorkSummaryDto {
    private LocalDate startDate;
    private LocalDate endDate;
    private Double totalHours;
    private Integer totalTasks;
    private Integer completedTasks;
    private Integer inProgressTasks;
    private Integer notStartedTasks;
    private Integer blockedTasks;
}
