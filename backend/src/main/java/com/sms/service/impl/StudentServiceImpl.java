package com.sms.service.impl;

import com.itextpdf.text.*;
import com.itextpdf.text.pdf.PdfPCell;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.sms.dto.StudentDTO;
import com.sms.entity.Student;
import com.sms.exception.DuplicateResourceException;
import com.sms.exception.ResourceNotFoundException;
import com.sms.repository.StudentRepository;
import com.sms.service.StudentService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;

    @Override
    public StudentDTO.Response createStudent(StudentDTO.Request request) {
        if (studentRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException(
                    "Student with email '" + request.getEmail() + "' already exists");
        }
        Student student = Student.builder()
                .fullName(request.getFullName())
                .email(request.getEmail())
                .department(request.getDepartment())
                .course(request.getCourse())
                .phoneNumber(request.getPhoneNumber())
                .dateOfBirth(request.getDateOfBirth())
                .build();
        Student saved = studentRepository.save(student);
        log.info("Student created with ID: {}", saved.getId());
        return mapToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentDTO.Response getStudentById(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        return mapToResponse(student);
    }

    @Override
    public StudentDTO.Response updateStudent(Long id, StudentDTO.Request request) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));

        // Check if email is taken by another student
        studentRepository.findByEmail(request.getEmail())
                .ifPresent(existing -> {
                    if (!existing.getId().equals(id)) {
                        throw new DuplicateResourceException(
                                "Email '" + request.getEmail() + "' is already in use");
                    }
                });

        student.setFullName(request.getFullName());
        student.setEmail(request.getEmail());
        student.setDepartment(request.getDepartment());
        student.setCourse(request.getCourse());
        student.setPhoneNumber(request.getPhoneNumber());
        student.setDateOfBirth(request.getDateOfBirth());

        Student updated = studentRepository.save(student);
        log.info("Student updated with ID: {}", updated.getId());
        return mapToResponse(updated);
    }

    @Override
    public void deleteStudent(Long id) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        studentRepository.delete(student);
        log.info("Student deleted with ID: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public StudentDTO.PageResponse getAllStudents(String search, String department, Pageable pageable) {
        Page<Student> page;
        boolean hasSearch = StringUtils.hasText(search);
        boolean hasDept = StringUtils.hasText(department);

        if (hasSearch && hasDept) {
            page = studentRepository.findByFullNameContainingIgnoreCaseAndDepartmentIgnoreCase(
                    search, department, pageable);
        } else if (hasSearch) {
            page = studentRepository.findByFullNameContainingIgnoreCase(search, pageable);
        } else if (hasDept) {
            page = studentRepository.findByDepartmentIgnoreCase(department, pageable);
        } else {
            page = studentRepository.findAll(pageable);
        }

        List<StudentDTO.Response> students = page.getContent()
                .stream().map(this::mapToResponse).collect(Collectors.toList());

        return StudentDTO.PageResponse.builder()
                .students(students)
                .currentPage(page.getNumber())
                .totalItems(page.getTotalElements())
                .totalPages(page.getTotalPages())
                .hasNext(page.hasNext())
                .hasPrevious(page.hasPrevious())
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<String> getAllDepartments() {
        return studentRepository.findAllDepartments();
    }

    @Override
    public byte[] exportToExcel() throws Exception {
        List<Student> students = studentRepository.findAll();
        try (XSSFWorkbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Students");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerFont.setColor(IndexedColors.WHITE.getIndex());
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.DARK_BLUE.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);
            headerStyle.setBorderBottom(BorderStyle.THIN);

            // Create header row
            Row headerRow = sheet.createRow(0);
            String[] headers = {"ID", "Full Name", "Email", "Department", "Course",
                    "Phone Number", "Date of Birth", "Created At"};
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
                sheet.autoSizeColumn(i);
            }

            // Data rows
            int rowNum = 1;
            for (Student student : students) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(student.getId());
                row.createCell(1).setCellValue(student.getFullName());
                row.createCell(2).setCellValue(student.getEmail());
                row.createCell(3).setCellValue(student.getDepartment());
                row.createCell(4).setCellValue(student.getCourse());
                row.createCell(5).setCellValue(student.getPhoneNumber());
                row.createCell(6).setCellValue(student.getDateOfBirth().toString());
                row.createCell(7).setCellValue(student.getCreatedAt().toString());
            }

            // Resize columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    @Override
    public byte[] exportToPdf() throws Exception {
        List<Student> students = studentRepository.findAll();
        Document document = new Document(PageSize.A4.rotate());
        ByteArrayOutputStream out = new ByteArrayOutputStream();

        PdfWriter.getInstance(document, out);
        document.open();

        // Title
        com.itextpdf.text.Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18,
                new BaseColor(0, 51, 102));
        Paragraph title = new Paragraph("Student Management System - Student List", titleFont);
        title.setAlignment(Element.ALIGN_CENTER);
        title.setSpacingAfter(20);
        document.add(title);

        // Table
        PdfPTable table = new PdfPTable(7);
        table.setWidthPercentage(100);
        table.setWidths(new float[]{1f, 2.5f, 3f, 2f, 2f, 2f, 1.8f});

        // Table headers
        com.itextpdf.text.Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9,
                BaseColor.WHITE);
        String[] headers = {"ID", "Full Name", "Email", "Department", "Course", "Phone", "DOB"};
        for (String header : headers) {
            PdfPCell cell = new PdfPCell(new Phrase(header, headerFont));
            cell.setBackgroundColor(new BaseColor(0, 51, 102));
            cell.setHorizontalAlignment(Element.ALIGN_CENTER);
            cell.setPadding(8);
            table.addCell(cell);
        }

        // Table data
        com.itextpdf.text.Font dataFont = FontFactory.getFont(FontFactory.HELVETICA, 8);
        boolean alternate = false;
        for (Student student : students) {
            BaseColor rowColor = alternate ? new BaseColor(240, 248, 255) : BaseColor.WHITE;
            String[] values = {
                    String.valueOf(student.getId()),
                    student.getFullName(),
                    student.getEmail(),
                    student.getDepartment(),
                    student.getCourse(),
                    student.getPhoneNumber(),
                    student.getDateOfBirth().toString()
            };
            for (String value : values) {
                PdfPCell cell = new PdfPCell(new Phrase(value, dataFont));
                cell.setBackgroundColor(rowColor);
                cell.setPadding(6);
                table.addCell(cell);
            }
            alternate = !alternate;
        }

        document.add(table);

        // Footer
        com.itextpdf.text.Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 8,
                BaseColor.GRAY);
        Paragraph footer = new Paragraph("Generated on: " + java.time.LocalDateTime.now(), footerFont);
        footer.setAlignment(Element.ALIGN_RIGHT);
        footer.setSpacingBefore(10);
        document.add(footer);

        document.close();
        return out.toByteArray();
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
