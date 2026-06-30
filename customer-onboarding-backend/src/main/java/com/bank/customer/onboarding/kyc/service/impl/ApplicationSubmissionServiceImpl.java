package com.bank.customer.onboarding.kyc.service.impl;

import com.bank.customer.onboarding.address.repository.ApplicationAddressRepository;
import com.bank.customer.onboarding.common.enums.AddressType;
import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.document.entity.ApplicationDocument;
import com.bank.customer.onboarding.document.repository.ApplicationDocumentRepository;
import com.bank.customer.onboarding.exception.*;
import com.bank.customer.onboarding.kyc.dto.response.SubmitApplicationResponse;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import com.bank.customer.onboarding.kyc.service.ApplicationSubmissionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationSubmissionServiceImpl
        implements ApplicationSubmissionService {

    private final CustomerApplicationRepository
            applicationRepository;

    private final ApplicationAddressRepository
            addressRepository;

    private final ApplicationDocumentRepository
            documentRepository;

    @Override
    public ApiResponse<SubmitApplicationResponse>
    submitApplication(
            String referenceNumber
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
                    "Application already submitted."
            );
        }

        validateCustomerDetails(
                application
        );

        validateAddresses(
                application
        );

        validateDocuments(
                application
        );

        application.setKycStatus(
                KycStatus.PENDING_REVIEW
        );

        application.setRejectionReason(
                null
        );

        application.setReviewedBy(
                null
        );

        application.setReviewedAt(
                null
        );

        application.setSubmittedAt(
                LocalDateTime.now()
        );

        application =
                applicationRepository
                        .save(
                                application
                        );

        SubmitApplicationResponse
                data =
                new SubmitApplicationResponse(
                        application
                                .getReferenceNumber(),
                        application
                                .getCustomerUser()
                                .getCustomerUserId(),
                        application
                                .getCustomerUser()
                                .getMobileNumber(),
                        application
                                .getCustomerUser()
                                .getAadhaarNumber(),
                        application
                                .getKycStatus()
                );

        return ApiResponse
                .<SubmitApplicationResponse>
                        builder()
                .success(true)
                .status(200)
                .message(
                        "Application submitted successfully."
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

    private void validateCustomerDetails(
            CustomerApplication application
    ) {

        if (application.getFirstName() == null
                || application.getLastName() == null
                || application.getDob() == null
                || application.getEmail() == null) {

            throw new CustomerDetailsNotCompletedException(
                    "Customer details are incomplete."
            );
        }
    }

    private void validateAddresses(
            CustomerApplication application
    ) {

        boolean permanentExists =
                addressRepository
                        .existsByApplicationAndAddressType(
                                application,
                                AddressType.PERMANENT
                        );

        boolean communicationExists =
                addressRepository
                        .existsByApplicationAndAddressType(
                                application,
                                AddressType.COMMUNICATION
                        );

        if (!permanentExists
                || !communicationExists) {

            throw new AddressNotCompletedException(
                    "Address details are incomplete."
            );
        }
    }

    private void validateDocuments(
            CustomerApplication application
    ) {

        List<ApplicationDocument> documents =
                documentRepository
                        .findByApplication(
                                application
                        );

        boolean aadhaarExists =
                documents.stream()
                        .anyMatch(
                                d ->
                                        d.getDocumentType()
                                                == DocumentType.AADHAAR
                        );

        boolean panExists =
                documents.stream()
                        .anyMatch(
                                d ->
                                        d.getDocumentType()
                                                == DocumentType.PAN
                        );

        boolean photoExists =
                documents.stream()
                        .anyMatch(
                                d ->
                                        d.getDocumentType()
                                                == DocumentType.PHOTO
                        );

        if (!aadhaarExists
                || !panExists
                || !photoExists) {

            throw new MandatoryDocumentsMissingException(
                    "All mandatory documents must be uploaded."
            );
        }

        boolean rejectedDocumentExists =
                documents.stream()
                        .anyMatch(
                                d ->
                                        d.getDocumentStatus()
                                                == DocumentStatus.REJECTED
                        );

        if (rejectedDocumentExists) {

            throw new RejectedDocumentExistsException(
                    "Rejected documents must be re-uploaded."
            );
        }
    }
}
