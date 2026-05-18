package com.sms.service.impl;

import com.sms.dto.DashboardStatsDTO;
import com.sms.dto.StudentDTO;
import com.sms.entity.Student;
import com.sms.repository.StudentRepository;
import com.sms.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final StudentRepository studentRepository;

    @Override
    public DashboardStatsDTO getDashboardStats() {
        long totalStudents = studentRepository.countTotalStudents();

        // Students added in last 30 days
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        List<Student> recentStudentsList = studentRepository.findRecentStudents(thirtyDaysAgo);
        long newStudentsThisMonth = recentStudentsList.size();

        // Department counts
        List<Object[]> deptCounts = studentRepository.countByDepartment();
        Map<String, Long> studentsByDepartment = new LinkedHashMap<>();
        for (Object[] row : deptCounts) {
            studentsByDepartment.put((String) row[0], (Long) row[1]);
        }

        long totalDepartments = studentsByDepartment.size();

        // Recent 5 students
        List<StudentDTO.Response> recentStudents = recentStudentsList.stream()
                .limit(5)
                .map(this::mapToResponse)
                .collect(Collectors.toList());

        return DashboardStatsDTO.builder()
                .totalStudents(totalStudents)
                .newStudentsThisMonth(newStudentsThisMonth)
                .totalDepartments(totalDepartments)
                .studentsByDepartment(studentsByDepartment)
                .recentStudents(recentStudents)
                .build();
    }

    private StudentDTO.Response mapToResponse(Student student) {
        return StudentDTO.Response.builder()
                .id(student.getId())
                .fullName(student.getFullName())
                .email(student.getEmail())
                .department(student.getDepartment())
                .course(student.getCourse())
                .phoneNumber(student.getPhoneNumber())
                .dateOfBirth(student.getDateOfBirth())
                .createdAt(student.getCreatedAt())
                .updatedAt(student.getUpdatedAt())
                .build();
    }
}
