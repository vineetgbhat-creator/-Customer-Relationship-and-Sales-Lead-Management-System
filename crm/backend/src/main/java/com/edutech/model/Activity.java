package com.edutech.model;

import java.time.LocalDate;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "activity")
@Getter @Setter @NoArgsConstructor
public class Activity {

    public enum Type { CALL, MEETING, EMAIL, FOLLOW_UP }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long activityId;

    @NotNull(message = "Lead is required")
    @ManyToOne(optional = false)
    @JoinColumn(name = "lead_id", nullable = false, foreignKey = @ForeignKey(name = "fk_activity_lead"))
    private Lead lead;

    @NotNull(message = "Activity type is required")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Type activityType;

    @NotBlank(message = "Subject is required")
    @Size(max = 120, message = "Subject must be at most 120 characters")
    @Column(nullable = false, length = 120)
    private String subject;

    @NotNull(message = "Due date is required")
    @Column(nullable = false)
    private LocalDate dueDate;

    private LocalDate completedDate;

    @Size(max = 200, message = "Outcome must be at most 200 characters")
    @Column(length = 200)
    private String outcome;

    @Size(max = 500, message = "Notes must be at most 500 characters")
    @Column(length = 500)
    private String notes;
}
