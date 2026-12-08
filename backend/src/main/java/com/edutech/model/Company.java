package com.edutech.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "company", uniqueConstraints = @UniqueConstraint(name = "uk_company_name", columnNames = "company_name"))
@Getter @Setter @NoArgsConstructor
public class Company {

    public enum Status { ACTIVE, INACTIVE }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)   // AUTO_INCREMENT in MySQL
    private Long companyId;

    @NotBlank(message = "Company name is required")
    @Size(min = 2, max = 100, message = "Company name must be 2-100 characters")
    @Column(name = "company_name", nullable = false, length = 100)
    private String companyName;

    @Size(max = 60, message = "Industry must be at most 60 characters")
    private String industry;

    @Pattern(regexp = "^$|^(https?://)?[\\w.-]+\\.[A-Za-z]{2,}(/.*)?$", message = "Website format is invalid")
    @Size(max = 120)
    private String website;

    @Size(max = 60, message = "City must be at most 60 characters")
    private String city;

    @Pattern(regexp = "^$|^[0-9]{10}$", message = "Phone must be exactly 10 digits")
    @Column(length = 15)
    private String phone;

    @NotNull(message = "Status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Status status = Status.ACTIVE;
}
