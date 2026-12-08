package com.edutech.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.exception.UserException;
import com.edutech.model.Company;
import com.edutech.model.Contact;
import com.edutech.model.Lead;
import com.edutech.repository.ActivityRepository;
import com.edutech.repository.LeadRepository;
import com.edutech.repository.OpportunityRepository;

@Service
@Transactional
public class LeadService {

    private final LeadRepository leadRepo;
    private final ActivityRepository activityRepo;
    private final OpportunityRepository opportunityRepo;
    private final CompanyService companyService;
    private final ContactService contactService;

    public LeadService(LeadRepository leadRepo, ActivityRepository activityRepo, OpportunityRepository opportunityRepo,
                       CompanyService companyService, ContactService contactService) {
        this.leadRepo = leadRepo;
        this.activityRepo = activityRepo;
        this.opportunityRepo = opportunityRepo;
        this.companyService = companyService;
        this.contactService = contactService;
    }

    @Transactional(readOnly = true)
    public List<Lead> getAll(Lead.Status status, String assignedTo) {
        if (status != null) return leadRepo.findByStatusOrderByLeadIdDesc(status);
        if (assignedTo != null && !assignedTo.isBlank())
            return leadRepo.findByAssignedToContainingIgnoreCaseOrderByLeadIdDesc(assignedTo.trim());
        return leadRepo.findAllByOrderByLeadIdDesc();
    }

    @Transactional(readOnly = true)
    public Lead getById(Long id) {
        return leadRepo.findById(id)
                .orElseThrow(() -> new UserException("Lead not found with id " + id, HttpStatus.NOT_FOUND));
    }

    public Lead create(Lead l) {
        l.setLeadId(null);
        link(l);
        l.setCreatedDate(LocalDate.now());
        return leadRepo.save(l);
    }

    public Lead update(Long id, Lead in) {
        Lead l = getById(id);
        if (l.getStatus() == Lead.Status.LOST && in.getStatus() != Lead.Status.LOST)
            throw new UserException("A LOST lead cannot be re-opened; register a new lead instead");
        link(in);
        l.setLeadSource(in.getLeadSource());
        l.setCompany(in.getCompany());
        l.setContact(in.getContact());
        l.setAssignedTo(in.getAssignedTo());
        l.setStatus(in.getStatus());
        l.setRating(in.getRating());
        l.setNotes(in.getNotes());
        return leadRepo.save(l);
    }

    /** Quick stage change used by the Angular lead detail page (assignment / qualification). */
    public Lead changeStatus(Long id, Lead.Status status) {
        Lead l = getById(id);
        if (l.getStatus() == Lead.Status.LOST && status != Lead.Status.LOST)
            throw new UserException("A LOST lead cannot be re-opened; register a new lead instead");
        l.setStatus(status);
        return leadRepo.save(l);
    }

    /** Leads that already have activities or opportunities are kept for history; mark them LOST instead. */
    public void delete(Long id) {
        Lead l = getById(id);
        long acts = activityRepo.countByLead_LeadId(id);
        long opps = opportunityRepo.countByLead_LeadId(id);
        if (acts > 0 || opps > 0)
            throw new UserException("Cannot delete lead: it has " + acts + " activit(ies) and " + opps
                    + " opportunit(ies). Mark the lead as LOST instead.", HttpStatus.CONFLICT);
        leadRepo.delete(l);
    }

    private void link(Lead l) {
        Company company = companyService.getById(l.getCompany().getCompanyId());
        if (company.getStatus() == Company.Status.INACTIVE)
            throw new UserException("Cannot register a lead against an INACTIVE company");
        l.setCompany(company);
        if (l.getContact() != null && l.getContact().getContactId() != null) {
            Contact contact = contactService.getById(l.getContact().getContactId());
            if (!contact.getCompany().getCompanyId().equals(company.getCompanyId()))
                throw new UserException("Selected contact does not belong to the selected company");
            l.setContact(contact);
        } else {
            l.setContact(null);
        }
    }
}
