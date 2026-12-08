package com.edutech.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.exception.UserException;
import com.edutech.model.Lead;
import com.edutech.model.Opportunity;
import com.edutech.repository.LeadRepository;
import com.edutech.repository.OpportunityRepository;

@Service
@Transactional
public class OpportunityService {

    private final OpportunityRepository oppRepo;
    private final LeadRepository leadRepo;
    private final LeadService leadService;

    public OpportunityService(OpportunityRepository oppRepo, LeadRepository leadRepo, LeadService leadService) {
        this.oppRepo = oppRepo;
        this.leadRepo = leadRepo;
        this.leadService = leadService;
    }

    @Transactional(readOnly = true)
    public List<Opportunity> getAll(Opportunity.Stage stage, LocalDate from, LocalDate to) {
        boolean hasRange = from != null || to != null;
        LocalDate f = from != null ? from : LocalDate.of(2000, 1, 1);
        LocalDate t = to != null ? to : LocalDate.of(2100, 12, 31);
        if (stage != null && hasRange) return oppRepo.findByStageAndExpectedCloseDateBetweenOrderByExpectedCloseDateAsc(stage, f, t);
        if (stage != null) return oppRepo.findByStageOrderByExpectedCloseDateAsc(stage);
        if (hasRange) return oppRepo.findByExpectedCloseDateBetweenOrderByExpectedCloseDateAsc(f, t);
        return oppRepo.findAllByOrderByExpectedCloseDateAsc();
    }

    @Transactional(readOnly = true)
    public Opportunity getById(Long id) {
        return oppRepo.findById(id)
                .orElseThrow(() -> new UserException("Opportunity not found with id " + id, HttpStatus.NOT_FOUND));
    }

    /** Business rule: only a QUALIFIED (or already CONVERTED) lead can generate an opportunity. */
    public Opportunity create(Opportunity o) {
        o.setOpportunityId(null);
        Lead lead = leadService.getById(o.getLead().getLeadId());
        if (lead.getStatus() != Lead.Status.QUALIFIED && lead.getStatus() != Lead.Status.CONVERTED)
            throw new UserException("Only a QUALIFIED lead can be converted into an opportunity (lead status is "
                    + lead.getStatus() + ")");
        validate(o, lead);
        o.setLead(lead);
        applyStageRules(o);
        Opportunity saved = oppRepo.save(o);
        if (lead.getStatus() == Lead.Status.QUALIFIED) {      // convert the lead
            lead.setStatus(Lead.Status.CONVERTED);
            leadRepo.save(lead);
        }
        return saved;
    }

    public Opportunity update(Long id, Opportunity in) {
        Opportunity o = getById(id);
        Lead lead = o.getLead();                              // the parent lead cannot be changed
        validate(in, lead);
        o.setOpportunityName(in.getOpportunityName());
        o.setEstimatedValue(in.getEstimatedValue());
        o.setExpectedCloseDate(in.getExpectedCloseDate());
        o.setStage(in.getStage());
        o.setProbability(in.getProbability());
        applyStageRules(o);
        return oppRepo.save(o);
    }

    public void delete(Long id) {
        Opportunity o = getById(id);
        if (o.getStage() == Opportunity.Stage.WON)
            throw new UserException("A WON opportunity cannot be deleted (kept for revenue history)", HttpStatus.CONFLICT);
        oppRepo.delete(o);
    }

    private void validate(Opportunity o, Lead lead) {
        if (o.getExpectedCloseDate().isBefore(lead.getCreatedDate()))
            throw new UserException("Expected close date cannot be before the lead was created (" + lead.getCreatedDate() + ")");
    }

    private void applyStageRules(Opportunity o) {
        if (o.getStage() == Opportunity.Stage.WON) o.setProbability(100);
        if (o.getStage() == Opportunity.Stage.LOST) o.setProbability(0);
    }
}
