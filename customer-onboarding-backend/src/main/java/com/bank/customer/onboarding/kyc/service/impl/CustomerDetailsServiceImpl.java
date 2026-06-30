package com.bank.customer.onboarding.kyc.service.impl;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.InvalidAgeException;
import com.bank.customer.onboarding.exception.InvalidApplicationStatusException;
import com.bank.customer.onboarding.kyc.dto.request.CustomerDetailsRequest;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDetailsResponse;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import com.bank.customer.onboarding.kyc.service.CustomerDetailsService;

import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerDetailsServiceImpl
        implements CustomerDetailsService {

    private final CustomerApplicationRepository
            applicationRepository;

    @Override
    public ApiResponse<CustomerDetailsResponse>
    saveCustomerDetails(
            String referenceNumber,
            CustomerDetailsRequest request
    ) {

        CustomerApplication application =
                applicationRepository
                        .findByReferenceNumber(
                                referenceNumber
                        )
                        .orElseThrow(
                                () ->
                                        new CustomerApplicationNotFoundException(
                                                "Application not found."
                                        )
                        );

        if (application.getKycStatus()
                != KycStatus.DRAFT) {

            throw new InvalidApplicationStatusException(
                    "Customer details can be updated only for DRAFT applications."
            );
        }

        validateAge(
                request.dob()
        );

        application.setFirstName(
                request.firstName()
        );

        application.setLastName(
                request.lastName()
        );

        application.setGuardianName(
                request.guardianName()
        );

        application.setDob(
                request.dob()
        );

        application.setEmail(
                request.email()
        );

        application.setPanNumber(
                request.panNumber()
        );

        application.setConsentAccepted(
                request.consentAccepted()
        );

        application =
                applicationRepository
                        .save(
                                application
                        );

        CustomerDetailsResponse data =
                new CustomerDetailsResponse(
                        application.getReferenceNumber(),
                        application.getFirstName(),
                        application.getLastName(),
                        application.getGuardianName(),
                        application.getDob(),
                        application.getEmail(),
                        application.getPanNumber(),
                        application.getConsentAccepted(),
                        application.getKycStatus()
                );

        return ApiResponse
                .<CustomerDetailsResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Customer details saved successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(
                        data
                )
                .build();
    }

    private void validateAge(
            LocalDate dob
    ) {

        int age =
                Period.between(
                        dob,
                        LocalDate.now()
                ).getYears();

        if (age < 18) {

            throw new InvalidAgeException(
                    "Customer age should be 18 years or above."
            );
        }
    }
}