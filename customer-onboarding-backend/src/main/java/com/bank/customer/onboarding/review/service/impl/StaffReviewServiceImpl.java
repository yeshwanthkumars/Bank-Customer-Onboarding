package com.bank.customer.onboarding.review.service.impl;

import com.bank.customer.onboarding.auth.entity.StaffUser;
import com.bank.customer.onboarding.auth.respository.StaffUserRepository;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.customer.entity.Customer;
import com.bank.customer.onboarding.customer.repository.CustomerRepository;
import com.bank.customer.onboarding.exception.ApplicationNotUnderReviewException;
import com.bank.customer.onboarding.exception.CustomerAlreadyCreatedException;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.InvalidCredentialsException;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import com.bank.customer.onboarding.review.dto.request.RejectApplicationRequest;
import com.bank.customer.onboarding.review.dto.response.ApplicationDetailResponse;
import com.bank.customer.onboarding.review.dto.response.ApplicationSummaryResponse;
import com.bank.customer.onboarding.review.dto.response.ApprovalResponse;
import com.bank.customer.onboarding.review.dto.response.RejectionResponse;
import com.bank.customer.onboarding.review.entity.KycReview;
import com.bank.customer.onboarding.review.repository.KycReviewRepository;
import com.bank.customer.onboarding.review.service.StaffReviewService;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional
public class StaffReviewServiceImpl
        implements StaffReviewService {

    private final CustomerApplicationRepository
            applicationRepository;

    private final CustomerRepository
            customerRepository;

    private final KycReviewRepository
            reviewRepository;

    private final StaffUserRepository
            staffRepository;

    @Override
    public ApiResponse<List<ApplicationSummaryResponse>>
    getPendingApplications() {

        return buildSummary(
                KycStatus.PENDING_REVIEW
        );
    }

    @Override
    public ApiResponse<List<ApplicationSummaryResponse>>
    getApprovedApplications() {

        return buildSummary(
                KycStatus.APPROVED
        );
    }

    @Override
    public ApiResponse<List<ApplicationSummaryResponse>>
    getRejectedApplications() {

        return buildSummary(
                KycStatus.REJECTED
        );
    }

    @Override
    public ApiResponse<ApplicationDetailResponse>
    getApplicationDetails(
            String referenceNumber
    ) {

        CustomerApplication application =
                getApplication(
                        referenceNumber
                );

        ApplicationDetailResponse data =
                new ApplicationDetailResponse(
                        application.getReferenceNumber(),
                        application.getFirstName(),
                        application.getLastName(),
                        application.getCustomerUser()
                                .getMobileNumber(),
                        application.getAadhaarNumber(),
                        application.getPanNumber(),
                        application.getEmail(),
                        application.getKycStatus(),
                        application.getSubmittedAt()
                );

        return ApiResponse
                .<ApplicationDetailResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Application fetched successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(data)
                .build();
    }

    @Override
    public ApiResponse<ApprovalResponse>
    approveApplication(
            String referenceNumber
    ) {

        CustomerApplication application =
                getApplication(
                        referenceNumber
                );

        if (application.getKycStatus()
                != KycStatus.PENDING_REVIEW) {

            throw new ApplicationNotUnderReviewException(
                    "Application is not under review."
            );
        }

        if (customerRepository
                .existsByApplication(
                        application
                )) {

            throw new CustomerAlreadyCreatedException(
                    "Customer already created."
            );
        }

        StaffUser reviewer =
                getLoggedInStaff();

        String customerId =
                generateCustomerId();

        Customer customer =
                Customer.builder()
                        .customerId(
                                customerId
                        )
                        .application(
                                application
                        )
                        .mobileNumber(
                                application
                                        .getCustomerUser()
                                        .getMobileNumber()
                        )
                        .aadhaarNumber(
                                application
                                        .getAadhaarNumber()
                        )
                        .panNumber(
                                application
                                        .getPanNumber()
                        )
                        .firstName(
                                application
                                        .getFirstName()
                        )
                        .lastName(
                                application
                                        .getLastName()
                        )
                        .email(
                                application
                                        .getEmail()
                        )
                        .customerStatus(
                                "ACTIVE"
                        )
                        .build();

        customerRepository.save(
                customer
        );

        application.setCustomerId(
                customerId
        );

        application.setKycStatus(
                KycStatus.APPROVED
        );

        application.setApprovedAt(
                LocalDateTime.now()
        );

        application.setReviewedAt(
                LocalDateTime.now()
        );

        application.setReviewedBy(
                reviewer.getStaffId()
        );

        applicationRepository.save(
                application
        );

        KycReview review =
                KycReview.builder()
                        .application(
                                application
                        )
                        .reviewer(
                                reviewer
                        )
                        .action(
                                "APPROVED"
                        )
                        .comments(
                                "Application Approved"
                        )
                        .reviewedAt(
                                LocalDateTime.now()
                        )
                        .build();

        reviewRepository.save(
                review
        );

        ApprovalResponse data =
                new ApprovalResponse(
                        application.getReferenceNumber(),
                        customerId,
                        KycStatus.APPROVED
                );

        return ApiResponse
                .<ApprovalResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Application approved successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(data)
                .build();
    }

    @Override
    public ApiResponse<RejectionResponse>
    rejectApplication(
            String referenceNumber,
            RejectApplicationRequest request
    ) {

        CustomerApplication application =
                getApplication(
                        referenceNumber
                );

        if (application.getKycStatus()
                != KycStatus.PENDING_REVIEW) {

            throw new ApplicationNotUnderReviewException(
                    "Application is not under review."
            );
        }

        StaffUser reviewer =
                getLoggedInStaff();

        application.setKycStatus(
                KycStatus.REJECTED
        );

        application.setRejectionReason(
                request.comments()
        );

        application.setReviewedAt(
                LocalDateTime.now()
        );

        application.setReviewedBy(
                reviewer.getStaffId()
        );

        applicationRepository.save(
                application
        );

        KycReview review =
                KycReview.builder()
                        .application(
                                application
                        )
                        .reviewer(
                                reviewer
                        )
                        .action(
                                "REJECTED"
                        )
                        .comments(
                                request.comments()
                        )
                        .reviewedAt(
                                LocalDateTime.now()
                        )
                        .build();

        reviewRepository.save(
                review
        );

        RejectionResponse data =
                new RejectionResponse(
                        application.getReferenceNumber(),
                        KycStatus.REJECTED,
                        request.comments()
                );

        return ApiResponse
                .<RejectionResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Application rejected successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(data)
                .build();
    }

    private ApiResponse<List<ApplicationSummaryResponse>>
    buildSummary(
            KycStatus status
    ) {

        List<ApplicationSummaryResponse> data =
                applicationRepository
                        .findByKycStatus(
                                status
                        )
                        .stream()
                        .map(application ->
                                new ApplicationSummaryResponse(
                                        application.getReferenceNumber(),
                                        application.getFirstName(),
                                        application.getLastName(),
                                        application.getCustomerUser()
                                                .getMobileNumber(),
                                        application.getAadhaarNumber(),
                                        application.getKycStatus(),
                                        application.getSubmittedAt()
                                )
                        )
                        .toList();

        return ApiResponse
                .<List<ApplicationSummaryResponse>>
                        builder()
                .success(true)
                .status(200)
                .message(
                        "Applications fetched successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(data)
                .build();
    }

    private CustomerApplication
    getApplication(
            String referenceNumber
    ) {

        return applicationRepository
                .findByReferenceNumber(
                        referenceNumber
                )
                .orElseThrow(
                        () ->
                                new CustomerApplicationNotFoundException(
                                        "Application not found."
                                )
                );
    }

    private StaffUser
    getLoggedInStaff() {

        String loginId =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        return staffRepository
                .findByLoginId(
                        loginId
                )
                .orElseThrow(
                        () ->
                                new InvalidCredentialsException(
                                        "Staff not found."
                                )
                );
    }

    private String
    generateCustomerId() {

        String date =
                LocalDate.now()
                        .format(
                                DateTimeFormatter
                                        .ofPattern(
                                                "yyyyMMdd"
                                        )
                        );

        long count =
                customerRepository.count()
                        + 1;

        return "YBCUS"
                + date
                + String.format(
                "%04d",
                count
        );
    }
}