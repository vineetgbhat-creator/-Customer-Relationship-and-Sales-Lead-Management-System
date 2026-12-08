package com.edutech.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.edutech.model.Company;

public interface CompanyRepository extends JpaRepository<Company, Long> {
    boolean existsByCompanyNameIgnoreCase(String companyName);
    boolean existsByCompanyNameIgnoreCaseAndCompanyIdNot(String companyName, Long companyId);

    @Query("select c from Company c where lower(c.companyName) like lower(concat('%', :q, '%')) "
         + "or lower(c.city) like lower(concat('%', :q, '%')) "
         + "or lower(c.industry) like lower(concat('%', :q, '%')) order by c.companyName")
    List<Company> search(@Param("q") String q);
}
