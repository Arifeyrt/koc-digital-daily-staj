package com.kocdaily.koc_daily.controller;


import com.kocdaily.koc_daily.dto.auth.ApiResponse;
import com.kocdaily.koc_daily.entity.Team;
import com.kocdaily.koc_daily.entity.User;
import com.kocdaily.koc_daily.service.TeamService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teams")
@CrossOrigin(origins = "*")
public class TeamController {

    @Autowired
    private TeamService teamService;

    @GetMapping("/public/names")
    public ResponseEntity<ApiResponse<List<String>>> getAllTeamNames() {
        ApiResponse<List<String>> response = teamService.getAllTeamNames();
        return ResponseEntity.ok(response);
    }

    // Tüm takımları getir (Public - kayıt için gerekli)
    @GetMapping("/public/list")
    public ResponseEntity<ApiResponse<List<Team>>> getAllTeams() {
        ApiResponse<List<Team>> response = teamService.getAllTeams();
        return ResponseEntity.ok(response);
    }

    // Takım detaylarını getir
    @GetMapping("/{teamId}")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('TEAM_LEADER'))")
    public ResponseEntity<ApiResponse<Team>> getTeamById(@PathVariable Long teamId) {
        ApiResponse<Team> response = teamService.getTeamById(teamId);
        return ResponseEntity.ok(response);
    }

    // Takım oluştur (Sadece Admin)
    @PostMapping("/create")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Team>> createTeam(@RequestBody @Valid CreateTeamRequest request) {
        ApiResponse<Team> response = teamService.createTeam(request.getName(), request.getDescription());
        return ResponseEntity.ok(response);
    }

    // Takım güncelle (Sadece Admin)
    @PutMapping("/{teamId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Team>> updateTeam(
            @PathVariable Long teamId,
            @RequestBody @Valid UpdateTeamRequest request) {
        ApiResponse<Team> response = teamService.updateTeam(teamId, request.getName(), request.getDescription());
        return ResponseEntity.ok(response);
    }

    // Takım sil (Sadece Admin)
    @DeleteMapping("/{teamId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteTeam(@PathVariable Long teamId) {
        ApiResponse<String> response = teamService.deleteTeam(teamId);
        return ResponseEntity.ok(response);
    }

    // Takım üyelerini getir (Admin veya kendi takımının lideri)
    @GetMapping("/{teamId}/members")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('TEAM_LEADER'))")
    public ResponseEntity<ApiResponse<List<User>>> getTeamMembers(@PathVariable Long teamId) {
        ApiResponse<List<User>> response = teamService.getTeamMembers(teamId);
        return ResponseEntity.ok(response);
    }

    // Takımdaki çalışanları getir (Takım lideri için - lider hariç)
    @GetMapping("/{teamId}/employees")
    @PreAuthorize("hasRole('ADMIN') or (hasRole('TEAM_LEADER'))")
    public ResponseEntity<ApiResponse<List<User>>> getTeamEmployees(@PathVariable Long teamId) {
        ApiResponse<List<User>> response = teamService.getTeamEmployees(teamId);
        return ResponseEntity.ok(response);
    }

    // Takım liderini getir
    @GetMapping("/{teamId}/leader")
    @PreAuthorize("hasRole('ADMIN') or hasRole('TEAM_LEADER')")
    public ResponseEntity<ApiResponse<User>> getTeamLeader(@PathVariable Long teamId) {
        ApiResponse<User> response = teamService.getTeamLeader(teamId);
        return ResponseEntity.ok(response);
    }

    // Takım lideri ata (Sadece Admin)
    @PostMapping("/{teamId}/assign-leader")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Team>> assignTeamLeader(
            @PathVariable Long teamId,
            @RequestBody @Valid AssignLeaderRequest request) {
        ApiResponse<Team> response = teamService.assignTeamLeader(teamId, request.getUserId());
        return ResponseEntity.ok(response);
    }

    // Takım lideri kaldır (Sadece Admin)
    @PostMapping("/{teamId}/remove-leader")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Team>> removeTeamLeader(@PathVariable Long teamId) {
        ApiResponse<Team> response = teamService.removeTeamLeader(teamId);
        return ResponseEntity.ok(response);
    }

    // Lidersiz takımları getir (Sadece Admin)
    @GetMapping("/without-leader")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Team>>> getTeamsWithoutLeader() {
        ApiResponse<List<Team>> response = teamService.getTeamsWithoutLeader();
        return ResponseEntity.ok(response);
    }

    // Takım ara
    @GetMapping("/search")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<Team>>> searchTeams(@RequestParam String query) {
        ApiResponse<List<Team>> response = teamService.searchTeams(query);
        return ResponseEntity.ok(response);
    }

    // Takım istatistikleri (Sadece Admin)
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<TeamService.TeamStats>> getTeamStats() {
        ApiResponse<TeamService.TeamStats> response = teamService.getTeamStats();
        return ResponseEntity.ok(response);
    }

    // DTO Classes
    public static class CreateTeamRequest {
        @NotBlank(message = "Takım adı boş olamaz")
        private String name;

        private String description;

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class UpdateTeamRequest {
        @NotBlank(message = "Takım adı boş olamaz")
        private String name;

        private String description;

        // Getters and Setters
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
    }

    public static class AssignLeaderRequest {
        @NotNull(message = "Kullanıcı ID'si boş olamaz")
        private Long userId;

        // Getters and Setters
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
    }
}
