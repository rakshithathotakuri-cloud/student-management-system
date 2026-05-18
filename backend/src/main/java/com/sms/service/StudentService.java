package com.sms.service;

import com.sms.dto.StudentDTO;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface StudentService {

    StudentDTO.Response createStudent(StudentDTO.Request request);

    StudentDTO.Response getStudentById(Long id);

    StudentDTO.Response updateStudent(Long id, StudentDTO.Request request);

    void deleteStudent(Long id);

    StudentDTO.PageResponse getAllStudents(String search, String department, Pageable pageable);

    List<String> getAllDepartments();

    byte[] exportToExcel() throws Exception;

    byte[] exportToPdf() throws Exception;
}
