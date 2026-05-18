package com.sms.dto;

import lombok.*;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsDTO {
    private long totalStudents;
    private long newStudentsThisMonth;
    private long totalDepartments;
    private Map<String, Long> studentsByDepartment;
    private java.util.List<StudentDTO.Response> recentStudents;
}
