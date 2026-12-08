package com.edutech.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.dto.DashboardSummary;
import com.edutech.model.Lead;
import com.edutech.model.Opportunity;
import com.edutech.repository.ActivityRepository;
import com.edutech.repository.CompanyRepository;
import com.edutech.repository.ContactRepository;
import com.edutech.repository.LeadRepository;
import com.edutech.repository.OpportunityRepository;

@Service
@Transactional(readOnly = true)
public class DashboardService {

    private final CompanyRepository companyRepo;
    private final ContactRepository contactRepo;
    private final LeadRepository leadRepo;
    private final ActivityRepository activityRepo;
    private final OpportunityRepository oppRepo;

    public DashboardService(CompanyRepository companyRepo, ContactRepository contactRepo, LeadRepository leadRepo,
                            ActivityRepository activityRepo, OpportunityRepository oppRepo) {
        this.companyRepo = companyRepo;
        this.contactRepo = contactRepo;
        this.leadRepo = leadRepo;
        this.activityRepo = activityRepo;
        this.oppRepo = oppRepo;
    }

    public DashboardSummary summary() {
        Map<String, Long> leadsByStatus = new LinkedHashMap<>();
        for (Lead.Status s : Lead.Status.values()) leadsByStatus.put(s.name(), leadRepo.countByStatus(s));

        Map<Opportunity.Stage, BigDecimal> byStage = new EnumMap<>(Opportunity.Stage.class);
        for (Opportunity.Stage s : Opportunity.Stage.values()) byStage.put(s, BigDecimal.ZERO);

        BigDecimal open = BigDecimal.ZERO, weighted = BigDecimal.ZERO;
        List<Opportunity> all = oppRepo.findAll();
        for (Opportunity o : all) {
            byStage.merge(o.getStage(), o.getEstimatedValue(), BigDecimal::add);
            if (o.getStage() != Opportunity.Stage.WON && o.getStage() != Opportunity.Stage.LOST) {
                open = open.add(o.getEstimatedValue());
                weighted = weighted.add(o.getEstimatedValue()
                        .multiply(BigDecimal.valueOf(o.getProbability()))
                        .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP));
            }
        }
        Map<String, BigDecimal> pipelineByStage = new LinkedHashMap<>();
        byStage.forEach((k, v) -> pipelineByStage.put(k.name(), v));

        LocalDate today = LocalDate.now();
        return new DashboardSummary(
                companyRepo.count(), contactRepo.count(), leadRepo.count(), all.size(),
                leadsByStatus, pipelineByStage, open, weighted,
                byStage.get(Opportunity.Stage.WON),
                activityRepo.countByCompletedDateIsNullAndDueDateGreaterThanEqual(today),
                activityRepo.countByCompletedDateIsNullAndDueDateBefore(today),
                activityRepo.countByCompletedDateIsNotNull());
    }
}
