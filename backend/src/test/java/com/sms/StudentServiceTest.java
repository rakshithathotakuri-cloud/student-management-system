package com.sms;

import com.sms.dto.StudentDTO;
import com.sms.entity.Student;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.StudentRepository;
import com.sms.service.impl.StudentServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("Student Service Tests")
class StudentServiceTest {

    @Mock
    private StudentRepository studentRepository;

    @InjectMocks
    private StudentServiceImpl studentService;

    private Student student;
    private StudentDTO.Request request;

    @BeforeEach
    void setUp() {
        student = Student.builder()
                .id(1L)
                .fullName("John Doe")
                .email("john@example.com")
                .department("Computer Science")
                .course("B.Tech")
                .phoneNumber("9876543210")
                .dateOfBirth(LocalDate.of(2000, 1, 15))
                .build();

        request = StudentDTO.Request.builder()
                .fullName("John Doe")
                .email("john@example.com")
                .department("Computer Science")
                .course("B.Tech")
                .phoneNumber("9876543210")
                .dateOfBirth(LocalDate.of(2000, 1, 15))
                .build();
    }

    @Test
    @DisplayName("Should create student successfully")
    void createStudent_Success() {
        when(studentRepository.existsByEmail(anyString())).thenReturn(false);
        when(studentRepository.save(any(Student.class))).thenReturn(student);

        StudentDTO.Response response = studentService.createStudent(request);

        assertThat(response).isNotNull();
        assertThat(response.getFullName()).isEqualTo("John Doe");
        assertThat(response.getEmail()).isEqualTo("john@example.com");
        verify(studentRepository, times(1)).save(any(Student.class));
    }

    @Test
    @DisplayName("Should throw DuplicateResourceException when email exists")
    void createStudent_DuplicateEmail() {
        when(studentRepository.existsByEmail(anyString())).thenReturn(true);

        assertThatThrownBy(() -> studentService.createStudent(request))
                .isInstanceOf(DuplicateResourceException.class)
                .hasMessageContaining("already exists");

        verify(studentRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should return student by ID")
    void getStudentById_Success() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));

        StudentDTO.Response response = studentService.getStudentById(1L);

        assertThat(response).isNotNull();
        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getEmail()).isEqualTo("john@example.com");
    }

    @Test
    @DisplayName("Should throw ResourceNotFoundException when student not found")
    void getStudentById_NotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.getStudentById(99L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessageContaining("Student not found");
    }

    @Test
    @DisplayName("Should update student successfully")
    void updateStudent_Success() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        when(studentRepository.findByEmail(anyString())).thenReturn(Optional.empty());
        when(studentRepository.save(any(Student.class))).thenReturn(student);

        StudentDTO.Response response = studentService.updateStudent(1L, request);

        assertThat(response).isNotNull();
        verify(studentRepository, times(1)).save(any(Student.class));
    }

    @Test
    @DisplayName("Should delete student successfully")
    void deleteStudent_Success() {
        when(studentRepository.findById(1L)).thenReturn(Optional.of(student));
        doNothing().when(studentRepository).delete(any(Student.class));

        assertThatCode(() -> studentService.deleteStudent(1L)).doesNotThrowAnyException();
        verify(studentRepository, times(1)).delete(student);
    }

    @Test
    @DisplayName("Should throw exception when deleting non-existent student")
    void deleteStudent_NotFound() {
        when(studentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> studentService.deleteStudent(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }
}
