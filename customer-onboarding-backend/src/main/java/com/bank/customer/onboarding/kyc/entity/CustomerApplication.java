package com.bank.customer.onboarding.kyc.entity;

import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.common.enums.KycStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_application")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerApplication
        extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
            name = "reference_number",
            nullable = false,
            unique = true
    )
    private String referenceNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "customer_user_id",
            nullable = false
    )
    private CustomerUser customerUser;

    @Column(name = "customer_id")
    private String customerId;

    @Column(name = "aadhaar_number")
    private String aadhaarNumber;

    @Column(name = "first_name")
    private String firstName;

    @Column(name = "last_name")
    private String lastName;

    @Column(name = "guardian_name")
    private String guardianName;

    private LocalDate dob;

    private String email;

    @Column(name = "pan_number")
    private String panNumber;

    @Column(name = "consent_accepted")
    private Boolean consentAccepted;

    @Column(name = "initiated_by")
    private Long initiatedBy;

    @Column(name = "initiated_by_role")
    private String initiatedByRole;

    @Column(name = "reviewed_by")
    private String reviewedBy;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;

    @Column(name = "rejection_reason")
    private String rejectionReason;

    @Enumerated(EnumType.STRING)
    @Column(name = "kyc_status")
    private KycStatus kycStatus;

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "approved_at")
    private LocalDateTime approvedAt;
}