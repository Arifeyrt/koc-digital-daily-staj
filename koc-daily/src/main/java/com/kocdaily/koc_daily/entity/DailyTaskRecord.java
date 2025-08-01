package com.kocdaily.koc_daily.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_task_records")
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class DailyTaskRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "work_date", nullable = false)
    private LocalDate workDate;

    @Column(name = "task_title", nullable = false)
    private String taskTitle;

    @Column(name = "task_description", length = 1000)
    private String taskDescription;

    @Column(name = "hours_worked", nullable = false)
    private Double hoursWorked;

    @Column(length = 500)
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    // Kaydı oluşturan kullanıcı (Many-to-One)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        if (workDate == null) {
            workDate = LocalDate.now();
        }
        if (status == null) {
            status = TaskStatus.IN_PROGRESS;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // TaskStatus enum
    public enum TaskStatus {
        NOT_STARTED, IN_PROGRESS, COMPLETED, BLOCKED
    }
}
