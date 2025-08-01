package com.kocdaily.koc_daily.service;

import com.kocdaily.koc_daily.dto.auth.*;
import com.kocdaily.koc_daily.entity.DailyTaskRecord;
import com.kocdaily.koc_daily.entity.User;
import com.kocdaily.koc_daily.repository.DailyTaskRecordRepository;
import com.kocdaily.koc_daily.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class DailyTaskRecordService {

    @Autowired
    private DailyTaskRecordRepository dailyTaskRecordRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<DailyTaskRecordResponseDto> createTaskRecord(DailyTaskRecordCreateDto createDto, String userEmail) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);

            DailyTaskRecord taskRecord = new DailyTaskRecord();
            taskRecord.setTaskTitle(createDto.getTaskTitle());
            taskRecord.setTaskDescription(createDto.getTaskDescription());
            taskRecord.setHoursWorked(createDto.getHoursWorked());
            taskRecord.setNotes(createDto.getNotes());
            taskRecord.setWorkDate(createDto.getWorkDate() != null ? createDto.getWorkDate() : LocalDate.now());
            taskRecord.setStatus(createDto.getStatus() != null ? createDto.getStatus() : DailyTaskRecord.TaskStatus.IN_PROGRESS);
            taskRecord.setUser(user);

            DailyTaskRecord savedRecord = dailyTaskRecordRepository.save(taskRecord);
            return ApiResponse.success("Görev kaydı başarıyla oluşturuldu", convertToResponseDTO(savedRecord));
        } catch (Exception e) {
            return ApiResponse.error("Görev kaydı oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<DailyTaskRecordResponseDto> updateTaskRecord(Long taskId, DailyTaskRecordUpdateDto updateDto, String userEmail) {
        try {
            DailyTaskRecord taskRecord = dailyTaskRecordRepository.findById(taskId).orElse(null);
            User currentUser = userRepository.findByEmail(userEmail).orElse(null);

            if(!taskRecord.getUser().getId().equals(currentUser.getId())) {
                return ApiResponse.error("Bu görev kaydını güncelleme yetkiniz yok");
            }

            taskRecord.setTaskTitle(updateDto.getTaskTitle());
            taskRecord.setTaskDescription(updateDto.getTaskDescription());
            taskRecord.setHoursWorked(updateDto.getHoursWorked());
            taskRecord.setNotes(updateDto.getNotes());
            taskRecord.setStatus(updateDto.getStatus());
            if(updateDto.getWorkDate() != null) {
                taskRecord.setWorkDate(updateDto.getWorkDate());
            }

            DailyTaskRecord updatedRecord = dailyTaskRecordRepository.save(taskRecord);
            return ApiResponse.success("Görev kaydı başarıyla güncellendi", convertToResponseDTO(updatedRecord));
        } catch (Exception e) {
            return ApiResponse.error("Görev kaydı güncellenemedi " + e.getMessage());
        }
    }

    public ApiResponse<String> deleteTaskRecord(Long taskId, String userEmail) {
        try {
            DailyTaskRecord taskRecord = dailyTaskRecordRepository.findById(taskId).orElse(null);
            User currentUser =  userRepository.findByEmail(userEmail).orElse(null);

            // Sadece kendi görevlerini silebilir
            if (!taskRecord.getUser().getId().equals(currentUser.getId())) {
                return ApiResponse.error("Bu görev kaydını silme yetkiniz yok");
            }

            dailyTaskRecordRepository.delete(taskRecord);
            return ApiResponse.success("Görev kaydı başarıyla silindi");
        } catch (Exception e) {
            return ApiResponse.error("Görev kaydı silinirken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<List<DailyTaskRecordResponseDto>> getUserTaskRecords(String userEmail) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByUserId(user.getId());
            List<DailyTaskRecordResponseDto> responseDTOs = records.stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success("Görev kayıtları başarıyla getirildi", responseDTOs);
        } catch (Exception e) {
            return ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<List<DailyTaskRecordResponseDto>> getUserTaskRecordsByDate(String userEmail, LocalDate date) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByUserIdAndWorkDate(user.getId(), date);
            List<DailyTaskRecordResponseDto> responseDTOs = records.stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success("Belirtilen tarihteki görev kayıtları getirildi", responseDTOs);
        } catch (Exception e) {
            return ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<List<DailyTaskRecordResponseDto>> getUserTaskRecordsByDateRange(String userEmail, LocalDate startDate, LocalDate endDate) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByUserIdAndDateRange(user.getId(), startDate, endDate);
            List<DailyTaskRecordResponseDto> responseDTOs = records.stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success("Belirtilen tarih aralığındaki görev kayıtları getirildi", responseDTOs);
        } catch (Exception e) {
            return ApiResponse.error("Görev kayıtları getirilirken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<WorkSummaryDto> getUserWorkSummary(String userEmail, LocalDate startDate, LocalDate endDate) {
        try {
            User user = userRepository.findByEmail(userEmail).orElse(null);
            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByUserIdAndDateRange(user.getId(), startDate, endDate);

            Double totalHours = dailyTaskRecordRepository.getTotalHoursByUserAndDateRange(user.getId(), startDate, endDate);

            WorkSummaryDto summary = new WorkSummaryDto();
            summary.setStartDate(startDate);
            summary.setEndDate(endDate);
            summary.setTotalHours(totalHours != null ? totalHours : 0.0);
            summary.setTotalTasks(records.size());
            summary.setCompletedTasks((int) records.stream().filter(r -> r.getStatus() == DailyTaskRecord.TaskStatus.COMPLETED).count());
            summary.setInProgressTasks((int) records.stream().filter(r -> r.getStatus() == DailyTaskRecord.TaskStatus.IN_PROGRESS).count());
            summary.setNotStartedTasks((int) records.stream().filter(r -> r.getStatus() == DailyTaskRecord.TaskStatus.NOT_STARTED).count());
            summary.setBlockedTasks((int) records.stream().filter(r -> r.getStatus() == DailyTaskRecord.TaskStatus.BLOCKED).count());

            return ApiResponse.success("Çalışma özeti başarıyla oluşturuldu", summary);
        } catch (Exception e) {
            return ApiResponse.error("Çalışma özeti oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<List<DailyTaskRecordResponseDto>> getTeamTaskRecords(String teamLeaderEmail, LocalDate startDate, LocalDate endDate) {
        try {
            User teamLeader = userRepository.findByEmail(teamLeaderEmail).orElse(null);

            // Takım lideri kontrolü
            if (teamLeader.getRole() != User.Role.TEAM_LEADER && teamLeader.getRole() != User.Role.ADMIN) {
                return ApiResponse.error("Takım kayıtlarını görüntüleme yetkiniz yok");
            }

            if (teamLeader.getTeam() == null) {
                return ApiResponse.error("Takım lideri bir takıma atanmamış");
            }

            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByTeamIdAndDateRange(
                    teamLeader.getTeam().getId(), startDate, endDate);

            List<DailyTaskRecordResponseDto> responseDTOs = records.stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());

            return ApiResponse.success("Takım görev kayıtları başarıyla getirildi", responseDTOs);
        } catch (Exception e) {
            return ApiResponse.error("Takım görev kayıtları getirilirken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<TeamDailySummaryDto> getTeamDailySummary(String teamLeaderEmail, LocalDate date) {
        try {
            User teamLeader = userRepository.findByEmail(teamLeaderEmail).orElse(null);

            // Takım lideri kontrolü
            if (teamLeader.getRole() != User.Role.TEAM_LEADER && teamLeader.getRole() != User.Role.ADMIN) {
                return ApiResponse.error("Takım raporlarını görüntüleme yetkiniz yok");
            }

            if (teamLeader.getTeam() == null) {
                return ApiResponse.error("Takım lideri bir takıma atanmamış");
            }

            Long teamId = teamLeader.getTeam().getId();
            List<DailyTaskRecord> teamRecords = dailyTaskRecordRepository.findByTeamIdAndWorkDate(teamId, date);

            TeamDailySummaryDto summary = new TeamDailySummaryDto();
            summary.setDate(date);
            summary.setTeamName(teamLeader.getTeam().getName());

            // Çalışanları grupla
            var employeeGroups = teamRecords.stream()
                    .collect(Collectors.groupingBy(record -> record.getUser()));

            List<TeamDailySummaryDto.EmployeeDailySummary> employeeSummaries = employeeGroups.entrySet().stream()
                    .map(entry -> {
                        User employee = entry.getKey();
                        List<DailyTaskRecord> employeeTasks = entry.getValue();

                        TeamDailySummaryDto.EmployeeDailySummary empSummary = new TeamDailySummaryDto.EmployeeDailySummary();
                        empSummary.setUserId(employee.getId());
                        empSummary.setFirstName(employee.getFirstName());
                        empSummary.setLastName(employee.getLastName());
                        empSummary.setTotalHours(employeeTasks.stream().mapToDouble(DailyTaskRecord::getHoursWorked).sum());
                        empSummary.setTasks(employeeTasks.stream().map(this::convertToResponseDTO).collect(Collectors.toList()));

                        return empSummary;
                    })
                    .collect(Collectors.toList());

            summary.setEmployees(employeeSummaries);
            summary.setTotalTeamHours(employeeSummaries.stream().mapToDouble(TeamDailySummaryDto.EmployeeDailySummary::getTotalHours).sum());

            return ApiResponse.success("Takım günlük özeti başarıyla oluşturuldu", summary);
        } catch (Exception e) {
            return ApiResponse.error("Takım günlük özeti oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    //@Transactional(readOnly = true)
    public ApiResponse<List<DailyTaskRecordResponseDto>> searchTasksByTitle(String taskTitle) {
        try {
            List<DailyTaskRecord> records = dailyTaskRecordRepository.findByTaskTitleContainingIgnoreCase(taskTitle);
            List<DailyTaskRecordResponseDto> responseDTOs = records.stream()
                    .map(this::convertToResponseDTO)
                    .collect(Collectors.toList());
            return ApiResponse.success("Görev arama sonuçları getirildi", responseDTOs);
        } catch (Exception e) {
            return ApiResponse.error("Görev arama işlemi sırasında hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<List<TeamMemberWeeklySummaryDto>> getTeamWeeklySummary(Long temLeaderId) {
        try{
            User teamLeader = userRepository.findById(temLeaderId).orElse(null);
            if (teamLeader == null) {
                return ApiResponse.error("Team Leader Not Found");
            }

            if(teamLeader.getRole() != User.Role.TEAM_LEADER){
                return ApiResponse.error("You don't have the role TEAM_LEADER");
            }

            if(teamLeader.getTeam() == null) {
                return ApiResponse.error("You don't have the team");
            }

            LocalDate today = LocalDate.now();
            LocalDate weekStart = today.with(java.time.DayOfWeek.MONDAY);
            LocalDate weekEnd = weekStart.plusDays(6);

            Long teamId = teamLeader.getTeam().getId();

            List<User> teamMembers = userRepository.findByTeamId(teamId);
            List<TeamMemberWeeklySummaryDto> teamSummaries = new ArrayList<>();

            for(User member : teamMembers) {
                List<DailyTaskRecord> weeklyTasks = dailyTaskRecordRepository.findByUserIdAndDateRange(
                        member.getId(), weekStart, weekEnd);

                List<DailyTaskRecord> todayTasks = dailyTaskRecordRepository.findByUserIdAndWorkDate(
                        member.getId(), today);

                Double weeklyHoursSum = dailyTaskRecordRepository.getTotalHoursByUserAndDateRange(
                        member.getId(), weekStart, weekEnd);

                Double todayHoursSum = dailyTaskRecordRepository.getTotalHoursByUserAndDate(
                        member.getId(), today);
                double todayHours = todayHoursSum != null ? todayHoursSum : 0.0;

                int todayTaskCount = todayTasks.size();

                String lastActive = weeklyTasks.stream()
                        .filter(task -> task.getUpdatedAt() != null)
                        .max((t1, t2) -> t1.getUpdatedAt().compareTo(t2.getUpdatedAt()))
                        .map(task -> calculateTimeAgo(task.getUpdatedAt()))
                        .orElse("No activity");

                String status = todayTaskCount > 0 ? "active" : "inactive";

                String avatar = (member.getFirstName().substring(0, 1) + member.getLastName().substring(0, 1)).toUpperCase();

                String color = generateColorForUser(member.getId());

                List<TeamMemberWeeklySummaryDto.TaskSummaryDto> taskSummaries = todayTasks.stream()
                        .map(task -> {
                            TeamMemberWeeklySummaryDto.TaskSummaryDto taskDto = new TeamMemberWeeklySummaryDto.TaskSummaryDto();
                            taskDto.setName(task.getTaskTitle());
                            taskDto.setHours(task.getHoursWorked());
                            taskDto.setTime(generateTimeRange(task.getHoursWorked())); // Saate göre zaman aralığı oluştur
                            return taskDto;
                        })
                        .collect(Collectors.toList());

                // Ana DTO'yu oluştur
                TeamMemberWeeklySummaryDto memberSummary = new TeamMemberWeeklySummaryDto();
                memberSummary.setId(member.getId());
                memberSummary.setName(member.getFirstName() + " " + member.getLastName());
                memberSummary.setAvatar(avatar);
                memberSummary.setWeeklyHours(weeklyHoursSum);
                memberSummary.setTodayHours(todayHours);
                memberSummary.setTodayTasks(todayTaskCount);
                memberSummary.setLastActive(lastActive);
                memberSummary.setStatus(status);
                memberSummary.setColor(color);
                memberSummary.setTasks(taskSummaries);

                teamSummaries.add(memberSummary);
            }

            return ApiResponse.success("Takım Haftalık Özeti Başarıyla Getirildi", teamSummaries);
        }catch (Exception e){
            return ApiResponse.error("Takım haftalık özeti getirilirken hata oluştu: " + e.getMessage());
        }
    }

    private String calculateTimeAgo(java.time.LocalDateTime updatedAt) {
        if (updatedAt == null) return "No activity";

        long hours = java.time.Duration.between(updatedAt, java.time.LocalDateTime.now()).toHours();

        if (hours < 1) {
            long minutes = java.time.Duration.between(updatedAt, java.time.LocalDateTime.now()).toMinutes();
            return minutes + " min ago";
        } else if (hours < 24) {
            return hours + " hour" + (hours > 1 ? "s" : "") + " ago";
        } else {
            long days = java.time.Duration.between(updatedAt, java.time.LocalDateTime.now()).toDays();
            return days + " day" + (days > 1 ? "s" : "") + " ago";
        }
    }

    private String generateColorForUser(Long userId) {
        // Kullanıcı ID'sine göre renk paleti
        String[] colors = {
                "#3b82f6", // blue
                "#8b5cf6", // purple
                "#10b981", // emerald
                "#f59e0b", // amber
                "#ef4444", // red
                "#06b6d4", // cyan
                "#84cc16", // lime
                "#f97316", // orange
                "#ec4899", // pink
                "#6366f1"  // indigo
        };

        int index = (int) (userId % colors.length);
        return colors[index];
    }

    private DailyTaskRecordResponseDto convertToResponseDTO(DailyTaskRecord record) {
        DailyTaskRecordResponseDto dto = new DailyTaskRecordResponseDto();
        dto.setId(record.getId());
        dto.setWorkDate(record.getWorkDate());
        dto.setTaskTitle(record.getTaskTitle());
        dto.setTaskDescription(record.getTaskDescription());
        dto.setHoursWorked(record.getHoursWorked());
        dto.setNotes(record.getNotes());
        dto.setStatus(record.getStatus());
        dto.setCreatedAt(record.getCreatedAt());
        dto.setUpdatedAt(record.getUpdatedAt());

        // User bilgilerini ekle
        DailyTaskRecordResponseDto.UserBasicInfoDTO userInfo = new DailyTaskRecordResponseDto.UserBasicInfoDTO();
        userInfo.setId(record.getUser().getId());
        userInfo.setFirstName(record.getUser().getFirstName());
        userInfo.setLastName(record.getUser().getLastName());
        userInfo.setEmail(record.getUser().getEmail());
        dto.setUser(userInfo);

        return dto;
    }

    private String generateTimeRange(double hours) {
        // Basit bir zaman aralığı oluşturma (9:00'dan başlayarak)
        int startHour = 9;
        int startMinute = 0;

        int totalMinutes = (int) (hours * 60);
        int endHour = startHour + (totalMinutes / 60);
        int endMinute = startMinute + (totalMinutes % 60);

        if (endMinute >= 60) {
            endHour += endMinute / 60;
            endMinute = endMinute % 60;
        }

        return String.format("%02d:%02d-%02d:%02d", startHour, startMinute, endHour, endMinute);
    }
}
