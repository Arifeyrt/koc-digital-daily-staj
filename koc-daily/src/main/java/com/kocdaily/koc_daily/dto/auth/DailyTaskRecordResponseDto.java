package com.kocdaily.koc_daily.dto.auth;

import com.kocdaily.koc_daily.entity.DailyTaskRecord;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DailyTaskRecordResponseDto {
    private Long id;
    private LocalDate workDate;
    private String taskTitle;
    private String taskDescription;
    private Double hoursWorked;
    private String notes;
    private DailyTaskRecord.TaskStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private UserBasicInfoDTO user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserBasicInfoDTO {
        private Long id;
        private String firstName;
        private String lastName;
        private String email;
    }
}
