package com.college.hospital.service;

import com.college.hospital.dto.PatientDTO;
import com.college.hospital.entity.Patient;
import com.college.hospital.exception.ResourceNotFoundException;
import com.college.hospital.repository.PatientRepository;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository repository;

    public PatientServiceImpl(PatientRepository repository) {
        this.repository = repository;
    }

    // ---------- Business validations ----------
    private void validate(PatientDTO dto) {
        if (dto.getAge() == null || dto.getAge() < 0 || dto.getAge() > 120) {
            throw new IllegalArgumentException("Age must be between 0 and 120");
        }
        if (dto.getAilment() == null || dto.getAilment().trim().isEmpty()) {
            throw new IllegalArgumentException("Ailment must not be empty");
        }
        if (dto.getAssignedDoctor() == null || dto.getAssignedDoctor().trim().isEmpty()) {
            throw new IllegalArgumentException("Assigned doctor must not be empty");
        }
    }

    private Patient toEntity(PatientDTO d) {
        Patient p = new Patient();
        copy(d, p);
        return p;
    }

    private void copy(PatientDTO d, Patient p) {
        p.setPatientName(d.getPatientName().trim());
        p.setAge(d.getAge());
        p.setGender(d.getGender().trim());
        p.setAdmissionDate(d.getAdmissionDate());
        p.setAilment(d.getAilment().trim());
        p.setAssignedDoctor(d.getAssignedDoctor().trim());
    }

    private PatientDTO toDto(Patient p) {
        PatientDTO d = new PatientDTO();
        d.setPatientId(p.getPatientId());
        d.setPatientName(p.getPatientName());
        d.setAge(p.getAge());
        d.setGender(p.getGender());
        d.setAdmissionDate(p.getAdmissionDate());
        d.setAilment(p.getAilment());
        d.setAssignedDoctor(p.getAssignedDoctor());
        return d;
    }

    private Patient findOrThrow(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id " + id));
    }

    // ---------- CRUD ----------
    @Override
    public PatientDTO addPatient(PatientDTO dto) {
        validate(dto);
        return toDto(repository.save(toEntity(dto)));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return repository.findAll().stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer id) {
        return toDto(findOrThrow(id));
    }

    @Override
    public PatientDTO updatePatient(Integer id, PatientDTO dto) {
        validate(dto);
        Patient existing = findOrThrow(id);
        copy(dto, existing);
        return toDto(repository.save(existing));
    }

    @Override
    public void deletePatient(Integer id) {
        repository.delete(findOrThrow(id));
    }

    // ---------- Reports ----------
    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAdmissionDates(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Both start and end dates are required");
        }
        if (start.isAfter(end)) {
            throw new IllegalArgumentException("Start date must not be after end date");
        }
        return repository.findByAdmissionDateBetween(start, end).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByAilment(String ailment) {
        if (ailment == null || ailment.trim().isEmpty()) {
            throw new IllegalArgumentException("Ailment keyword is required");
        }
        return repository.findByAilmentContainingIgnoreCase(ailment.trim()).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getByDoctor(String doctor) {
        if (doctor == null || doctor.trim().isEmpty()) {
            throw new IllegalArgumentException("Doctor name is required");
        }
        return repository.findByAssignedDoctorIgnoreCase(doctor.trim()).stream().map(this::toDto).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getPatientCountByDoctor() {
        Map<String, Long> result = new LinkedHashMap<>();
        for (Object[] row : repository.countPatientsGroupedByDoctor()) {
            result.put((String) row[0], (Long) row[1]);
        }
        return result;
    }
}
