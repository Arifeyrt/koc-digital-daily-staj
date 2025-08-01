package com.kocdaily.koc_daily.dto.auth;

import com.kocdaily.koc_daily.entity.DailyTaskRecord;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyTaskRecordUpdateDto {
    @NotBlank(message = "Görev başlığı boş olamaz")
    @Size(max = 255, message = "Görev başlığı en fazla 255 karakter olabilir")
    private String taskTitle;

    @Size(max = 1000, message = "Görev açıklaması en fazla 1000 karakter olabilir")
    private String taskDescription;

    @NotNull(message = "Çalışma saati belirtilmelidir")
    @DecimalMin(value = "0.1", message = "Çalışma saati en az 0.1 saat olmalıdır")
    @DecimalMax(value = "24.0", message = "Çalışma saati en fazla 24 saat olabilir")
    private Double hoursWorked;

    @Size(max = 500, message = "Notlar en fazla 500 karakter olabilir")
    private String notes;

    @NotNull(message = "Görev durumu belirtilmelidir")
    private DailyTaskRecord.TaskStatus status;

    private LocalDate workDate;
}
