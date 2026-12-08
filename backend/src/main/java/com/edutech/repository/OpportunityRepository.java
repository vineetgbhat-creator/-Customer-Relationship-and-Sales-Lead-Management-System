package com.edutech.repository;

import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.edutech.model.Opportunity;

public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {
    long countByLead_LeadId(Long leadId);
    List<Opportunity> findAllByOrderByExpectedCloseDateAsc();
    List<Opportunity> findByStageOrderByExpectedCloseDateAsc(Opportunity.Stage stage);
    List<Opportunity> findByExpectedCloseDateBetweenOrderByExpectedCloseDateAsc(LocalDate from, LocalDate to);
    List<Opportunity> findByStageAndExpectedCloseDateBetweenOrderByExpectedCloseDateAsc(
            Opportunity.Stage stage, LocalDate from, LocalDate to);
}
