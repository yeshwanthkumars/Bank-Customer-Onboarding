package com.bank.customer.onboarding.auth.entity;

import com.bank.customer.onboarding.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "customer_user")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerUser extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long customerUserId;

    @Column(nullable = false, unique = true)
    private String mobileNumber;

    @Builder.Default
    private Boolean mobileVerified = true;

    @Builder.Default
    private Boolean active = true;

    private LocalDateTime lastLoginTime;

    @Column(name = "aadhaar_number", length = 12)
    private String aadhaarNumber;

    @Builder.Default
    @Column(name = "aadhaar_verified")
    private Boolean aadhaarVerified = false;

    @Column(name = "aadhaar_verified_at")
    private LocalDateTime aadhaarVerifiedAt;
}
