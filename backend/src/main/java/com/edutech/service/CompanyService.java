package com.edutech.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.edutech.exception.UserException;
import com.edutech.model.Company;
import com.edutech.repository.CompanyRepository;
import com.edutech.repository.ContactRepository;
import com.edutech.repository.LeadRepository;

@Service
@Transactional
public class CompanyService {

    private final CompanyRepository companyRepo;
    private final ContactRepository contactRepo;
    private final LeadRepository leadRepo;

    public CompanyService(CompanyRepository companyRepo, ContactRepository contactRepo, LeadRepository leadRepo) {
        this.companyRepo = companyRepo;
        this.contactRepo = contactRepo;
        this.leadRepo = leadRepo;
    }

    @Transactional(readOnly = true)
    public List<Company> getAll(String q) {
        return (q == null || q.isBlank()) ? companyRepo.findAll() : companyRepo.search(q.trim());
    }

    @Transactional(readOnly = true)
    public Company getById(Long id) {
        return companyRepo.findById(id)
                .orElseThrow(() -> new UserException("Company not found with id " + id, HttpStatus.NOT_FOUND));
    }

    public Company create(Company c) {
        c.setCompanyId(null);
        if (companyRepo.existsByCompanyNameIgnoreCase(c.getCompanyName().trim()))
            throw new UserException("Company '" + c.getCompanyName() + "' already exists", HttpStatus.CONFLICT);
        c.setCompanyName(c.getCompanyName().trim());
        return companyRepo.save(c);
    }

    public Company update(Long id, Company in) {
        Company c = getById(id);
        if (companyRepo.existsByCompanyNameIgnoreCaseAndCompanyIdNot(in.getCompanyName().trim(), id))
            throw new UserException("Another company already uses the name '" + in.getCompanyName() + "'", HttpStatus.CONFLICT);
        c.setCompanyName(in.getCompanyName().trim());
        c.setIndustry(in.getIndustry());
        c.setWebsite(in.getWebsite());
        c.setCity(in.getCity());
        c.setPhone(in.getPhone());
        c.setStatus(in.getStatus());
        return companyRepo.save(c);
    }

    /** Delete is blocked when downstream records exist; the company must be deactivated instead. */
    public void delete(Long id) {
        Company c = getById(id);
        long contacts = contactRepo.countByCompany_CompanyId(id);
        long leads = leadRepo.countByCompany_CompanyId(id);
        if (contacts > 0 || leads > 0)
            throw new UserException("Cannot delete company: it has " + contacts + " contact(s) and " + leads
                    + " lead(s). Set its status to INACTIVE instead.", HttpStatus.CONFLICT);
        companyRepo.delete(c);
    }
}
