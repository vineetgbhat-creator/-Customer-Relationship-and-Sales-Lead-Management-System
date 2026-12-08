package com.edutech.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.edutech.model.Activity;

public interface ActivityRepository extends JpaRepository<Activity, Long> {
    long countByLead_LeadId(Long leadId);
    List<Activity> findByLead_LeadIdOrderByDueDateDesc(Long leadId);
    List<Activity> findAllByOrderByDueDateAsc();
    List<Activity> findByCompletedDateIsNullOrderByDueDateAsc();
    List<Activity> findByCompletedDateIsNotNullOrderByDueDateDesc();
    long countByCompletedDateIsNotNull();
    long countByCompletedDateIsNullAndDueDateBefore(LocalDate date);
    long countByCompletedDateIsNullAndDueDateGreaterThanEqual(LocalDate date);
}
