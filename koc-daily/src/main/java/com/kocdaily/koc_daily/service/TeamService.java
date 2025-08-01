package com.kocdaily.koc_daily.service;

import com.kocdaily.koc_daily.dto.auth.ApiResponse;
import com.kocdaily.koc_daily.entity.Team;
import com.kocdaily.koc_daily.entity.User;
import com.kocdaily.koc_daily.repository.TeamRepository;
import com.kocdaily.koc_daily.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class TeamService {

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private UserRepository userRepository;

    public ApiResponse<List<String>> getAllTeamNames() {
        try {
            List<Team> teams = teamRepository.findAllByOrderByNameAsc();
            List<String> teamNames = teams.stream()
                    .map(Team::getName)
                    .collect(Collectors.toList());
            return ApiResponse.success("Takım isimleri başarıyla getirildi", teamNames);
        } catch (Exception e) {
            return ApiResponse.error("Takım isimleri alınırken hata oluştu: " + e.getMessage());
        }
    }

    // Tüm takımları getir (Employee register için ve admin için)
    public ApiResponse<List<Team>> getAllTeams() {
        try {
            List<Team> teams = teamRepository.findAllByOrderByNameAsc();
            return ApiResponse.success(teams);
        } catch (Exception e) {
            return ApiResponse.error("Takımlar alınamadı: " + e.getMessage());
        }
    }

    // Takım detaylarını getir
    public ApiResponse<Team> getTeamById(Long teamId) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));
            return ApiResponse.success(team);
        } catch (Exception e) {
            return ApiResponse.error("Takım bulunamadı: " + e.getMessage());
        }
    }

    public ApiResponse<Team> createTeam(String name, String description) {
        try {
            // Takım adı kontrolü
            if (teamRepository.findByName(name).isPresent()) {
                return ApiResponse.error("Bu isimde bir takım zaten var");
            }

            Team team = new Team();
            team.setName(name);
            team.setDescription(description);
            team.setTeamLeader(null); // Başlangıçta lider yok

            Team savedTeam = teamRepository.save(team);
            return ApiResponse.success("Takım başarıyla oluşturuldu", savedTeam);

        } catch (Exception e) {
            return ApiResponse.error("Takım oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<Team> updateTeam(Long teamId, String name, String description) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            // İsim değişikliği varsa, başka takımda aynı isim var mı kontrol et
            if (!team.getName().equals(name)) {
                Optional<Team> existingTeam = teamRepository.findByName(name);
                if (existingTeam.isPresent() && !existingTeam.get().getId().equals(teamId)) {
                    return ApiResponse.error("Bu isimde başka bir takım zaten var");
                }
            }

            team.setName(name);
            team.setDescription(description);

            Team updatedTeam = teamRepository.save(team);
            return ApiResponse.success("Takım başarıyla güncellendi", updatedTeam);

        } catch (Exception e) {
            return ApiResponse.error("Takım güncellenirken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<String> deleteTeam(Long teamId) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            // Takımda üye var mı kontrol et
            List<User> members = userRepository.findByTeamId(teamId);
            if (!members.isEmpty()) {
                return ApiResponse.error("Takımda " + members.size() + " üye var. Önce üyeleri başka takımlara taşıyın.");
            }

            teamRepository.delete(team);
            return ApiResponse.success("Takım başarıyla silindi");

        } catch (Exception e) {
            return ApiResponse.error("Takım silinirken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<Team> assignTeamLeader(Long teamId, Long userId) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            // Kullanıcının rolü TEAM_LEADER mı?
            if (user.getRole() != User.Role.TEAM_LEADER) {
                return ApiResponse.error("Kullanıcının rolü TEAM_LEADER olmalı");
            }

            // Kullanıcı zaten başka bir takımın lideri mi?
            Optional<Team> existingLeaderTeam = teamRepository.findByTeamLeaderId(user.getId());
            if (existingLeaderTeam.isPresent()) {
                return ApiResponse.error("Bu kullanıcı zaten '" + existingLeaderTeam.get().getName() + "' takımının lideri");
            }

            // Takımın mevcut lideri varsa onu kaldır
            if (team.getTeamLeader() != null) {
                return ApiResponse.error("Bu takımın zaten bir lideri var: " + team.getTeamLeader().getFirstName() + " " + team.getTeamLeader().getLastName());
            }

            // Kullanıcının takımını bu takım yap (eğer farklı takımdaysa)
            user.setTeam(team);
            userRepository.save(user);

            // Takımın liderini ata
            team.setTeamLeader(user);
            Team updatedTeam = teamRepository.save(team);

            return ApiResponse.success("Takım lideri başarıyla atandı", updatedTeam);

        } catch (Exception e) {
            return ApiResponse.error("Takım lideri atanırken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<Team> removeTeamLeader(Long teamId) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            if (team.getTeamLeader() == null) {
                return ApiResponse.error("Bu takımın zaten lideri yok");
            }

            // Mevcut team leader'ı al
            User currentLeader = team.getTeamLeader();

            // Team'den leader'ı kaldır
            team.setTeamLeader(null);

            // Leader'ın team'ini de null yap (takımdan çıkar)
            currentLeader.setTeam(null);

            // Her ikisini de kaydet
            userRepository.save(currentLeader);
            Team updatedTeam = teamRepository.save(team);

            return ApiResponse.success("Takım lideri başarıyla kaldırıldı ve takımdan çıkarıldı", updatedTeam);

        } catch (Exception e) {
            return ApiResponse.error("Takım lideri kaldırılırken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<List<User>> getTeamMembers(Long teamId) {
        try {
            List<User> members = userRepository.findByTeamId(teamId);
            return ApiResponse.success(members);
        } catch (Exception e) {
            return ApiResponse.error("Takım üyeleri alınamadı: " + e.getMessage());
        }
    }

    public ApiResponse<List<User>> getTeamEmployees(Long teamId) {
        try {
            List<User> employees = userRepository.findEmployeesByTeamId(teamId);
            return ApiResponse.success(employees);
        } catch (Exception e) {
            return ApiResponse.error("Takım çalışanları alınamadı: " + e.getMessage());
        }
    }

    public ApiResponse<User> getTeamLeader(Long teamId) {
        try {
            Team team = teamRepository.findById(teamId)
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            if (team.getTeamLeader() != null) {
                return ApiResponse.success(team.getTeamLeader());
            } else {
                return ApiResponse.error("Bu takımda takım lideri atanmamış");
            }
        } catch (Exception e) {
            return ApiResponse.error("Takım lideri alınamadı: " + e.getMessage());
        }
    }

    public ApiResponse<List<Team>> getTeamsWithoutLeader() {
        try {
            List<Team> teams = teamRepository.findTeamsWithoutLeader();
            return ApiResponse.success(teams);
        } catch (Exception e) {
            return ApiResponse.error("Lidersiz takımlar alınamadı: " + e.getMessage());
        }
    }

    // Takım ara
    public ApiResponse<List<Team>> searchTeams(String searchTerm) {
        try {
            List<Team> teams = teamRepository.findByNameContainingIgnoreCase(searchTerm);
            return ApiResponse.success(teams);
        } catch (Exception e) {
            return ApiResponse.error("Takım arama sırasında hata oluştu: " + e.getMessage());
        }
    }

    // Kullanıcının belirli takımın lideri olup olmadığını kontrol et (Security için)
    public boolean isTeamLeader(String email, Long teamId) {
        try {
            User user = userRepository.findByEmail(email).orElse(null);
            if (user == null) return false;

            Team team = teamRepository.findById(teamId).orElse(null);
            if (team == null) return false;

            return team.getTeamLeader() != null &&
                    team.getTeamLeader().getId().equals(user.getId()) &&
                    user.getRole() == User.Role.TEAM_LEADER;
        } catch (Exception e) {
            return false;
        }
    }

    // Takım istatistikleri
    public ApiResponse<TeamStats> getTeamStats() {
        try {
            long totalTeams = teamRepository.count();
            List<Team> teamsWithoutLeader = teamRepository.findTeamsWithoutLeader();
            long teamsWithLeaders = totalTeams - teamsWithoutLeader.size();

            TeamStats stats = new TeamStats(totalTeams, teamsWithLeaders, teamsWithoutLeader.size());
            return ApiResponse.success(stats);
        } catch (Exception e) {
            return ApiResponse.error("Takım istatistikleri alınamadı: " + e.getMessage());
        }
    }

    // İstatistik DTO'su
    public static class TeamStats {
        private long totalTeams;
        private long teamsWithLeaders;
        private long teamsWithoutLeaders;

        public TeamStats(long totalTeams, long teamsWithLeaders, long teamsWithoutLeaders) {
            this.totalTeams = totalTeams;
            this.teamsWithLeaders = teamsWithLeaders;
            this.teamsWithoutLeaders = teamsWithoutLeaders;
        }

        // Getters
        public long getTotalTeams() { return totalTeams; }
        public long getTeamsWithLeaders() { return teamsWithLeaders; }
        public long getTeamsWithoutLeaders() { return teamsWithoutLeaders; }
    }



}
