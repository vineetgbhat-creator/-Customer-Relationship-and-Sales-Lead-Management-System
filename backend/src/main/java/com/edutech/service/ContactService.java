package com.edutech.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.exception.UserException;
import com.edutech.model.Company;
import com.edutech.model.Contact;
import com.edutech.repository.ContactRepository;
import com.edutech.repository.LeadRepository;

@Service
@Transactional
public class ContactService {

    private final ContactRepository contactRepo;
    private final LeadRepository leadRepo;
    private final CompanyService companyService;

    public ContactService(ContactRepository contactRepo, LeadRepository leadRepo, CompanyService companyService) {
        this.contactRepo = contactRepo;
        this.leadRepo = leadRepo;
        this.companyService = companyService;
    }

    @Transactional(readOnly = true)
    public List<Contact> getAll(String q, Long companyId) {
        if (companyId != null) return contactRepo.findByCompany_CompanyId(companyId);
        return (q == null || q.isBlank()) ? contactRepo.findAll() : contactRepo.search(q.trim());
    }

    @Transactional(readOnly = true)
    public Contact getById(Long id) {
        return contactRepo.findById(id)
                .orElseThrow(() -> new UserException("Contact not found with id " + id, HttpStatus.NOT_FOUND));
    }

    public Contact create(Contact c) {
        c.setContactId(null);
        Company company = resolveCompany(c);
        if (contactRepo.existsByEmailIgnoreCase(c.getEmail().trim()))
            throw new UserException("A contact with email '" + c.getEmail() + "' already exists", HttpStatus.CONFLICT);
        c.setCompany(company);
        c.setEmail(c.getEmail().trim().toLowerCase());
        return contactRepo.save(c);
    }

    public Contact update(Long id, Contact in) {
        Contact c = getById(id);
        Company company = resolveCompany(in);
        if (contactRepo.existsByEmailIgnoreCaseAndContactIdNot(in.getEmail().trim(), id))
            throw new UserException("Another contact already uses email '" + in.getEmail() + "'", HttpStatus.CONFLICT);
        c.setCompany(company);
        c.setFirstName(in.getFirstName());
        c.setLastName(in.getLastName());
        c.setDesignation(in.getDesignation());
        c.setEmail(in.getEmail().trim().toLowerCase());
        c.setPhone(in.getPhone());
        return contactRepo.save(c);
    }

    public void delete(Long id) {
        Contact c = getById(id);
        long leads = leadRepo.countByContact_ContactId(id);
        if (leads > 0)
            throw new UserException("Cannot delete contact: it is linked to " + leads
                    + " lead(s). Reassign or remove those leads first.", HttpStatus.CONFLICT);
        contactRepo.delete(c);
    }

    private Company resolveCompany(Contact c) {
        Company company = companyService.getById(c.getCompany().getCompanyId());
        if (company.getStatus() == Company.Status.INACTIVE)
            throw new UserException("Cannot add or move a contact to an INACTIVE company");
        return company;
    }
}
