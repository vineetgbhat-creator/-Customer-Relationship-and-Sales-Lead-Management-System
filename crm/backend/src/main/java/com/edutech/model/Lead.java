package com.edutech.model;

import java.time.LocalDate;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "sales_lead")   // LEAD is a reserved word in MySQL 8
@Getter @Setter @NoArgsConstructor
public class Lead {

    public enum Status { NEW, CONTACTED, QUALIFIED, CONVERTED, LOST }
    public enum Rating { HOT, WARM, COLD }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long leadId;

    @NotBlank(message = "Lead source is required")
    @Size(max = 50, message = "Lead source must be at most 50 characters")
    @Column(nullable = false, length = 50)
    private String leadSource;

    @NotNull(message = "Company is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "company_id", nullable = false, foreignKey = @ForeignKey(name = "fk_lead_company"))
    private Company company;

    /** Optional relationship: a lead may or may not have a named contact. */
    @ManyToOne
    @JoinColumn(name = "contact_id", foreignKey = @ForeignKey(name = "fk_lead_contact"))
    private Contact contact;

    @NotBlank(message = "Assigned sales representative is required")
    @Size(max = 60)
    @Column(nullable = false, length = 60)
    private String assignedTo;

    @Column(nullable = false, updatable = false)
    private LocalDate createdDate;

    @NotNull(message = "Status is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Status status = Status.NEW;

    @NotNull(message = "Rating is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Rating rating = Rating.WARM;

    @Size(max = 500, message = "Notes must be at most 500 characters")
    @Column(length = 500)
    private String notes;
}
