package com.edutech.model;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "opportunity")
@Getter @Setter @NoArgsConstructor
public class Opportunity {

    public enum Stage { PROSPECTING, PROPOSAL, NEGOTIATION, WON, LOST }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long opportunityId;

    @NotNull(message = "Lead is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "lead_id", nullable = false, foreignKey = @ForeignKey(name = "fk_opportunity_lead"))
    private Lead lead;

    @NotBlank(message = "Opportunity name is required")
    @Size(max = 120, message = "Opportunity name must be at most 120 characters")
    @Column(nullable = false, length = 120)
    private String opportunityName;

    @NotNull(message = "Estimated value is required")
    @DecimalMin(value = "0.01", message = "Estimated value must be greater than zero")
    @Digits(integer = 13, fraction = 2, message = "Estimated value allows up to 13 digits and 2 decimals")
    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal estimatedValue;

    @NotNull(message = "Expected close date is required")
    @Column(nullable = false)
    private LocalDate expectedCloseDate;

    @NotNull(message = "Stage is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Stage stage = Stage.PROSPECTING;

    @NotNull(message = "Probability is required")
    @Min(value = 0, message = "Probability cannot be below 0")
    @Max(value = 100, message = "Probability cannot exceed 100")
    @Column(nullable = false)
    private Integer probability;
}
