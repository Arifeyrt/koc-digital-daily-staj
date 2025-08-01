package com.kocdaily.koc_daily.repository;

import com.kocdaily.koc_daily.entity.DailyTaskRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DailyTaskRecordRepository extends JpaRepository<DailyTaskRecord, Long> {
    // Kullanıcı ID'sine göre günlük kayıtları bulma
    List<DailyTaskRecord> findByUserId(Long userId);

    // Belirli tarihteki tüm kayıtları bulma
    List<DailyTaskRecord> findByWorkDate(LocalDate workDate);

    // Kullanıcı ve tarih ile kayıtları bulma (günlük görüntüleme için)
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.workDate = :workDate ORDER BY dtr.createdAt DESC")
    List<DailyTaskRecord> findByUserIdAndWorkDate(@Param("userId") Long userId, @Param("workDate") LocalDate workDate);

    // Kullanıcı ve tarih aralığı ile kayıtları bulma (haftalık/aylık rapor için)
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.workDate >= :startDate AND dtr.workDate <= :endDate ORDER BY dtr.workDate DESC, dtr.createdAt DESC")
    List<DailyTaskRecord> findByUserIdAndDateRange(@Param("userId") Long userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Takım ve tarih aralığı ile kayıtları bulma (takım lideri için)
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.team.id = :teamId AND dtr.workDate BETWEEN :startDate AND :endDate ORDER BY dtr.workDate DESC, dtr.user.firstName ASC")
    List<DailyTaskRecord> findByTeamIdAndDateRange(@Param("teamId") Long teamId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Takım ve belirli tarih için kayıtları bulma
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.team.id = :teamId AND dtr.workDate = :workDate ORDER BY dtr.user.firstName ASC")
    List<DailyTaskRecord> findByTeamIdAndWorkDate(@Param("teamId") Long teamId, @Param("workDate") LocalDate workDate);

    // Kullanıcının belirli tarih aralığındaki toplam çalışma saati
    @Query("SELECT COALESCE(SUM(dtr.hoursWorked), 0.0) FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.workDate BETWEEN :startDate AND :endDate")
    Double getTotalHoursByUserAndDateRange(@Param("userId") Long userId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Kullanıcının belirli tarihteki toplam çalışma saati
    @Query("SELECT COALESCE(SUM(dtr.hoursWorked), 0.0) FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.workDate = :workDate")
    Double getTotalHoursByUserAndDate(@Param("userId") Long userId, @Param("workDate") LocalDate workDate);

    // Takımın belirli tarih aralığındaki toplam çalışma saati
    @Query("SELECT COALESCE(SUM(dtr.hoursWorked), 0.0) FROM DailyTaskRecord dtr WHERE dtr.user.team.id = :teamId AND dtr.workDate BETWEEN :startDate AND :endDate")
    Double getTotalHoursByTeamAndDateRange(@Param("teamId") Long teamId, @Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    // Duruma göre kayıtları bulma
    List<DailyTaskRecord> findByStatus(DailyTaskRecord.TaskStatus status);

    // Kullanıcı ve duruma göre kayıtları bulma
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.status = :status ORDER BY dtr.workDate DESC")
    List<DailyTaskRecord> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") DailyTaskRecord.TaskStatus status);

    // Görev başlığına göre arama (case insensitive)
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE LOWER(dtr.taskTitle) LIKE LOWER(CONCAT('%', :taskTitle, '%')) ORDER BY dtr.workDate DESC")
    List<DailyTaskRecord> findByTaskTitleContainingIgnoreCase(@Param("taskTitle") String taskTitle);

    // Kullanıcının son N günlük kayıtları
    @Query("SELECT dtr FROM DailyTaskRecord dtr WHERE dtr.user.id = :userId AND dtr.workDate >= :fromDate ORDER BY dtr.workDate DESC, dtr.createdAt DESC")
    List<DailyTaskRecord> findRecentByUserId(@Param("userId") Long userId, @Param("fromDate") LocalDate fromDate);

    // Takım için günlük özet raporu
    @Query("SELECT u.firstName, u.lastName, COALESCE(SUM(dtr.hoursWorked), 0.0) as totalHours " +
            "FROM User u LEFT JOIN DailyTaskRecord dtr ON u.id = dtr.user.id AND dtr.workDate = :workDate " +
            "WHERE u.team.id = :teamId " +
            "GROUP BY u.id, u.firstName, u.lastName " +
            "ORDER BY u.firstName ASC")
    List<Object[]> getDailyTeamSummary(@Param("teamId") Long teamId, @Param("workDate") LocalDate workDate);
}
