package com.edutech.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.edutech.model.Contact;

public interface ContactRepository extends JpaRepository<Contact, Long> {
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCaseAndContactIdNot(String email, Long contactId);
    long countByCompany_CompanyId(Long companyId);
    List<Contact> findByCompany_CompanyId(Long companyId);

    @Query("select c from Contact c where lower(c.firstName) like lower(concat('%', :q, '%')) "
         + "or lower(c.lastName) like lower(concat('%', :q, '%')) "
         + "or lower(c.email) like lower(concat('%', :q, '%')) "
         + "or lower(c.company.companyName) like lower(concat('%', :q, '%')) order by c.firstName")
    List<Contact> search(@Param("q") String q);
}
