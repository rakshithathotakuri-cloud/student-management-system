package com.sms.repository;

import com.sms.entity.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByEmail(String email);

    boolean existsByEmail(String email);

    // Search by name (case-insensitive)
    Page<Student> findByFullNameContainingIgnoreCase(String fullName, Pageable pageable);

    // Filter by department
    Page<Student> findByDepartmentIgnoreCase(String department, Pageable pageable);

    // Search by name AND filter by department
    Page<Student> findByFullNameContainingIgnoreCaseAndDepartmentIgnoreCase(
            String fullName, String department, Pageable pageable);

    // Count by department
    @Query("SELECT s.department, COUNT(s) FROM Student s GROUP BY s.department")
    List<Object[]> countByDepartment();

    // Get all distinct departments
    @Query("SELECT DISTINCT s.department FROM Student s ORDER BY s.department")
    List<String> findAllDepartments();

    // Count total students
    @Query("SELECT COUNT(s) FROM Student s")
    long countTotalStudents();

    // Recent students (last 30 days)
    @Query("SELECT s FROM Student s WHERE s.createdAt >= :date ORDER BY s.createdAt DESC")
    List<Student> findRecentStudents(@Param("date") java.time.LocalDateTime date);
}
