package com.edutech.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.exception.UserException;
import com.edutech.model.Activity;
import com.edutech.model.Lead;
import com.edutech.repository.ActivityRepository;

@Service
@Transactional
public class ActivityService {

    private final ActivityRepository activityRepo;
    private final LeadService leadService;

    public ActivityService(ActivityRepository activityRepo, LeadService leadService) {
        this.activityRepo = activityRepo;
        this.leadService = leadService;
    }

    @Transactional(readOnly = true)
    public List<Activity> getAll(Long leadId, Boolean completed) {
        if (leadId != null) return activityRepo.findByLead_LeadIdOrderByDueDateDesc(leadId);
        if (completed == null) return activityRepo.findAllByOrderByDueDateAsc();
        return completed ? activityRepo.findByCompletedDateIsNotNullOrderByDueDateDesc()
                         : activityRepo.findByCompletedDateIsNullOrderByDueDateAsc();
    }

    @Transactional(readOnly = true)
    public Activity getById(Long id) {
        return activityRepo.findById(id)
                .orElseThrow(() -> new UserException("Activity not found with id " + id, HttpStatus.NOT_FOUND));
    }

    public Activity create(Activity a) {
        a.setActivityId(null);
        Lead lead = leadService.getById(a.getLead().getLeadId());
        validate(a, lead);
        a.setLead(lead);
        a.setCompletedDate(null);
        a.setOutcome(null);
        return activityRepo.save(a);
    }

    public Activity update(Long id, Activity in) {
        Activity a = getById(id);
        Lead lead = leadService.getById(in.getLead().getLeadId());
        validate(in, lead);
        a.setLead(lead);
        a.setActivityType(in.getActivityType());
        a.setSubject(in.getSubject());
        a.setDueDate(in.getDueDate());
        a.setNotes(in.getNotes());
        return activityRepo.save(a);
    }

    /** Business rule: a follow-up is completed only once, and an outcome must be recorded. */
    public Activity complete(Long id, String outcome) {
        Activity a = getById(id);
        if (a.getCompletedDate() != null)
            throw new UserException("Activity is already completed", HttpStatus.CONFLICT);
        if (outcome == null || outcome.isBlank())
            throw new UserException("Outcome is required to complete an activity");
        if (outcome.length() > 200)
            throw new UserException("Outcome must be at most 200 characters");
        a.setOutcome(outcome.trim());
        a.setCompletedDate(LocalDate.now());
        return activityRepo.save(a);
    }

    public void delete(Long id) {
        Activity a = getById(id);
        activityRepo.delete(a);
    }

    private void validate(Activity a, Lead lead) {
        if (lead.getStatus() == Lead.Status.LOST)
            throw new UserException("Cannot schedule activities on a LOST lead");
        if (a.getDueDate().isBefore(lead.getCreatedDate()))
            throw new UserException("Due date cannot be before the lead was created (" + lead.getCreatedDate() + ")");
    }
}
