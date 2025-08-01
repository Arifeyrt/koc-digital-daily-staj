package com.kocdaily.koc_daily.controller;

import com.kocdaily.koc_daily.dto.auth.*;
import com.kocdaily.koc_daily.service.DailyTaskRecordService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.file.AccessDeniedException;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "*")
public class DailyTaskRecordController {
    @Autowired
    private DailyTaskRecordService dailyTaskRecordService;

    @PostMapping
    public ResponseEntity<ApiResponse<DailyTaskRecordResponseDto>> createTaskRecord(
            @Valid @RequestBody DailyTaskRecordCreateDto createDTO,
            Authentication authentication) {
        try {
            ApiResponse<DailyTaskRecordResponseDto> response = dailyTaskRecordService.createTaskRecord(
                    createDTO, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kaydı oluşturulurken hata oluştu: " + e.getMessage()));
        }
    }

    @PutMapping("/{taskId}")
    public ResponseEntity<ApiResponse<DailyTaskRecordResponseDto>> updateTaskRecord(
            @PathVariable Long taskId,
            @Valid @RequestBody DailyTaskRecordUpdateDto updateDTO,
            Authentication authentication) {
        try {
            ApiResponse<DailyTaskRecordResponseDto> response = dailyTaskRecordService.updateTaskRecord(
                    taskId, updateDTO, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kaydı güncellenirken hata oluştu: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{taskId}")
    public ResponseEntity<ApiResponse<Void>> deleteTaskRecord(
            @PathVariable Long taskId,
            Authentication authentication) {
        try {
            dailyTaskRecordService.deleteTaskRecord(taskId, authentication.getName());
            return ResponseEntity.ok(ApiResponse.success("Görev kaydı başarıyla silindi", null));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(ApiResponse.error("Bu işlem için yetkiniz yok"));
        }
    }

    @GetMapping("/my-tasks")
    public ResponseEntity<ApiResponse<List<DailyTaskRecordResponseDto>>> getMyTasks(
            Authentication authentication) {
        try {
            ApiResponse<List<DailyTaskRecordResponseDto>> tasks = dailyTaskRecordService.getUserTaskRecords(
                    authentication.getName());
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/my-tasks/date/{date}")
    public ResponseEntity<ApiResponse<List<DailyTaskRecordResponseDto>>> getMyTasksByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
            Authentication authentication) {
        try {
            ApiResponse<List<DailyTaskRecordResponseDto>> tasks = dailyTaskRecordService.getUserTaskRecordsByDate(
                    authentication.getName(), date);
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/my-tasks/today")
    public ResponseEntity<ApiResponse<List<DailyTaskRecordResponseDto>>> getMyTasksToday(
            Authentication authentication) {
        try {
            ApiResponse<List<DailyTaskRecordResponseDto>> tasks = dailyTaskRecordService.getUserTaskRecordsByDate(
                    authentication.getName(), LocalDate.now());
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/my-tasks/range")
    public ResponseEntity<ApiResponse<List<DailyTaskRecordResponseDto>>> getMyTasksByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            Authentication authentication) {
        try {
            ApiResponse<List<DailyTaskRecordResponseDto>> tasks = dailyTaskRecordService.getUserTaskRecordsByDateRange(
                    authentication.getName(), startDate, endDate);
            return ResponseEntity.ok(tasks);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/my-summary")
    public ResponseEntity<ApiResponse<WorkSummaryDto>> getMyWorkSummary(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            Authentication authentication) {
        try {
            ApiResponse<WorkSummaryDto> summary = dailyTaskRecordService.getUserWorkSummary(
                    authentication.getName(), startDate, endDate);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Çalışma özeti oluşturulurken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/my-summary/weekly")
    public ResponseEntity<ApiResponse<WorkSummaryDto>> getMyWeeklySummary(
            Authentication authentication) {
        try {
            LocalDate endDate = LocalDate.now();
            LocalDate startDate = endDate.minusDays(6); // Son 7 gün
            ApiResponse<WorkSummaryDto> summary = dailyTaskRecordService.getUserWorkSummary(
                    authentication.getName(), startDate, endDate);
            return ResponseEntity.ok(summary);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Haftalık özet oluşturulurken hata oluştu: " + e.getMessage()));
        }
    }

    @GetMapping("/team/weekly-summary/{teamLeaderId}")
    public ResponseEntity<ApiResponse<List<TeamMemberWeeklySummaryDto>>> getTeamWeeklySummary(
            @PathVariable Long teamLeaderId) {
        try {
            ApiResponse<List<TeamMemberWeeklySummaryDto>> response =
                    dailyTaskRecordService.getTeamWeeklySummary(teamLeaderId);

            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.badRequest().body(response);
            }
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Takım haftalık özeti getirilirken hata oluştu: " + e.getMessage()));
        }
    }

}
