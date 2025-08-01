package com.kocdaily.koc_daily.dto.auth;

import java.util.List;

public class TeamMemberWeeklySummaryDto {
    private Long id;
    private String name;
    private String avatar;
    private double weeklyHours;
    private double todayHours;
    private int todayTasks;
    private String lastActive;
    private String status;
    private String color;
    private List<TaskSummaryDto> tasks;

    // Constructors
    public TeamMemberWeeklySummaryDto() {}

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAvatar() {
        return avatar;
    }

    public void setAvatar(String avatar) {
        this.avatar = avatar;
    }

    public double getWeeklyHours() {
        return weeklyHours;
    }

    public void setWeeklyHours(double weeklyHours) {
        this.weeklyHours = weeklyHours;
    }

    public double getTodayHours() {
        return todayHours;
    }

    public void setTodayHours(double todayHours) {
        this.todayHours = todayHours;
    }

    public int getTodayTasks() {
        return todayTasks;
    }

    public void setTodayTasks(int todayTasks) {
        this.todayTasks = todayTasks;
    }

    public String getLastActive() {
        return lastActive;
    }

    public void setLastActive(String lastActive) {
        this.lastActive = lastActive;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public List<TaskSummaryDto> getTasks() {
        return tasks;
    }

    public void setTasks(List<TaskSummaryDto> tasks) {
        this.tasks = tasks;
    }

    public static class TaskSummaryDto {
        private String name;
        private double hours;
        private String time;

        // Constructors
        public TaskSummaryDto() {}

        // Getters and Setters
        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public double getHours() {
            return hours;
        }

        public void setHours(double hours) {
            this.hours = hours;
        }

        public String getTime() {
            return time;
        }

        public void setTime(String time) {
            this.time = time;
        }
    }
}
