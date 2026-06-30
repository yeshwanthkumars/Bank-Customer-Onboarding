package com.bank.customer.onboarding.kyc.repository;

import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CustomerApplicationRepository
        extends JpaRepository<CustomerApplication, Long> {

    Optional<CustomerApplication>
    findByReferenceNumber(
            String referenceNumber
    );

    Optional<CustomerApplication>
    findByCustomerUserAndKycStatus(
            CustomerUser customerUser,
            KycStatus kycStatus
    );

    Optional<CustomerApplication>
    findByReferenceNumberAndCustomerUser(
            String referenceNumber,
            CustomerUser customerUser
    );

    List<CustomerApplication> findByKycStatus(
            KycStatus kycStatus
    );

    List<CustomerApplication>
    findByCustomerUserOrderByUpdatedDateDesc(
            CustomerUser customerUser
    );

    long countByKycStatus(
            KycStatus kycStatus
    );
}