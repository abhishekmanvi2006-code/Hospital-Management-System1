package com.college.hospital.repository;

import com.college.hospital.entity.Patient;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface PatientRepository extends JpaRepository<Patient, Integer> {

    List<Patient> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);

    List<Patient> findByAilmentContainingIgnoreCase(String ailment);

    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);

    @Query("SELECT p.assignedDoctor, COUNT(p) FROM Patient p GROUP BY p.assignedDoctor ORDER BY COUNT(p) DESC")
    List<Object[]> countPatientsGroupedByDoctor();
}
