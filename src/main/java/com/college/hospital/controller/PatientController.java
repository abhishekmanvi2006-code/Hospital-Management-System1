package com.college.hospital.controller;

import com.college.hospital.dto.PatientDTO;
import com.college.hospital.service.PatientService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {

    private final PatientService service;

    public PatientController(PatientService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<PatientDTO> add(@Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addPatient(dto));
    }

    @GetMapping
    public ResponseEntity<List<PatientDTO>> getAll() {
        return ResponseEntity.ok(service.getAllPatients());
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<PatientDTO> getById(@PathVariable Integer patientId) {
        return ResponseEntity.ok(service.getPatientById(patientId));
    }

    @PutMapping("/{patientId}")
    public ResponseEntity<PatientDTO> update(@PathVariable Integer patientId, @Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.ok(service.updatePatient(patientId, dto));
    }

    @DeleteMapping("/{patientId}")
    public ResponseEntity<Void> delete(@PathVariable Integer patientId) {
        service.deletePatient(patientId);
        return ResponseEntity.noContent().build();
    }

    // ---------- Reports ----------
    @GetMapping("/reports/admissions")
    public ResponseEntity<List<PatientDTO>> byDates(
            @RequestParam("start") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam("end") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(service.getByAdmissionDates(start, end));
    }

    @GetMapping("/reports/ailment")
    public ResponseEntity<List<PatientDTO>> byAilment(@RequestParam("ailment") String ailment) {
        return ResponseEntity.ok(service.getByAilment(ailment));
    }

    @GetMapping("/reports/doctor")
    public ResponseEntity<List<PatientDTO>> byDoctor(@RequestParam("doctor") String doctor) {
        return ResponseEntity.ok(service.getByDoctor(doctor));
    }

    // Extra: patient count grouped by doctor (business calculation)
    @GetMapping("/reports/doctor-count")
    public ResponseEntity<Map<String, Long>> countByDoctor() {
        return ResponseEntity.ok(service.getPatientCountByDoctor());
    }
}
