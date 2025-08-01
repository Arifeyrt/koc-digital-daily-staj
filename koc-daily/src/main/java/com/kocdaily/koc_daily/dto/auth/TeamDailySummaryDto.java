package com.kocdaily.koc_daily.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TeamDailySummaryDto {
    private LocalDate date;
    private String teamName;
    private List<EmployeeDailySummary> employees;
    private Double totalTeamHours;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class EmployeeDailySummary {
        private Long userId;
        private String firstName;
        private String lastName;
        private Double totalHours;
        private List<DailyTaskRecordResponseDto> tasks;
    }
}
