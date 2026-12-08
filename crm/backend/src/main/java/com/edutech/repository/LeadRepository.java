package com.edutech.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import com.edutech.model.Lead;

public interface LeadRepository extends JpaRepository<Lead, Long> {
    long countByCompany_CompanyId(Long companyId);
    long countByContact_ContactId(Long contactId);
    long countByStatus(Lead.Status status);
    List<Lead> findByStatusOrderByLeadIdDesc(Lead.Status status);
    List<Lead> findAllByOrderByLeadIdDesc();
    List<Lead> findByAssignedToContainingIgnoreCaseOrderByLeadIdDesc(String assignedTo);
}
