package com.bank.customer.onboarding.review.entity;

import com.bank.customer.onboarding.auth.entity.StaffUser;
import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "kyc_review")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KycReview extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "application_id",
            nullable = false
    )
    private CustomerApplication application;

    @ManyToOne
    @JoinColumn(
            name = "reviewer_staff_id"
    )
    private StaffUser reviewer;

    @Column(name = "action")
    private String action;

    @Column(name = "comments")
    private String comments;

    @Column(name = "reviewed_at")
    private LocalDateTime reviewedAt;
}
