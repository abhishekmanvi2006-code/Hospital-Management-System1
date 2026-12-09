# Hospital Management System REST API

Spring Boot 3 + Spring Data JPA + MySQL, with a Bootstrap 5 + vanilla JS frontend served from `src/main/resources/static/`.

Website link - https://hospital-management-system1-production.up.railway.app/

## Run in Eclipse
1. Install JDK 17+ and MySQL 8 (make sure MySQL is running).
2. Edit `src/main/resources/application.properties` -> set `spring.datasource.username` / `password` (database `hospital_db` is created automatically).
3. Eclipse: **File > Import > Maven > Existing Maven Projects** > select this folder > Finish. Wait for dependencies to download.
4. Right-click `HospitalManagementApplication.java` > **Run As > Java Application**
   (or **Run As > Spring Boot App** if Spring Tools is installed).
5. Open http://localhost:8080

## Endpoints
| Operation | Method | Path | Status |
|---|---|---|---|
| Add | POST | /api/v1/patients | 201 |
| List | GET | /api/v1/patients | 200 |
| Get by id | GET | /api/v1/patients/{patientId} | 200 / 404 |
| Update | PUT | /api/v1/patients/{patientId} | 200 / 400 / 404 |
| Delete | DELETE | /api/v1/patients/{patientId} | 204 / 404 |
| Report: dates | GET | /api/v1/patients/reports/admissions?start=&end= | 200 |
| Report: ailment | GET | /api/v1/patients/reports/ailment?ailment= | 200 |
| Report: doctor | GET | /api/v1/patients/reports/doctor?doctor= | 200 |
| Patients per doctor | GET | /api/v1/patients/reports/doctor-count | 200 |

Sample body:
```json
{"patientName":"Asha Nair","age":34,"gender":"Female","admissionDate":"2026-11-25","ailment":"Viral fever","assignedDoctor":"Dr. Rao"}
```
Errors return JSON: `{ "status": 400, "message": "...", "fieldErrors": { ... } }`.

## Screenshots

### Patient Dashboard
![Dashboard](screenshots/Dashboard.png)

### Add Patient
![Add Patient](screenshots/AddPatient.png)

### Edit Patient
![Edit Patient](screenshots/EditPatient.png)

### Database Output
![Database](screenshots/Database.png)
