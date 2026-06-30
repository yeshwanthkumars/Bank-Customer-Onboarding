package com.bank.customer.onboarding.kyc.service.impl;

import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.auth.respository.CustomerUserRepository;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.customer.entity.Customer;
import com.bank.customer.onboarding.customer.repository.CustomerRepository;
import com.bank.customer.onboarding.exception.AadhaarNotVerifiedException;
import com.bank.customer.onboarding.exception.ApplicationAlreadyExistsException;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.CustomerNotFoundException;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDashboardItemResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationStatusResponse;
import com.bank.customer.onboarding.kyc.dto.response.StaffDashboardResponse;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import com.bank.customer.onboarding.kyc.service.KycApplicationService;
import com.bank.customer.onboarding.kyc.util.ReferenceNumberGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class KycApplicationServiceImpl
        implements KycApplicationService {

    private final CustomerUserRepository
            customerUserRepository;

    private final CustomerApplicationRepository
            applicationRepository;

    private final CustomerRepository
            customerRepository;

    private final ReferenceNumberGenerator
            referenceNumberGenerator;

    @Override
    public ApiResponse<KycApplicationResponse>
    createApplication() {

        CustomerUser customer =
                getLoggedInCustomer();

        if (!Boolean.TRUE.equals(
                customer.getAadhaarVerified()
        )) {

            throw new AadhaarNotVerifiedException(
                    "Please verify Aadhaar before creating application."
            );
        }

        Optional<CustomerApplication> draft =
                applicationRepository
                        .findByCustomerUserAndKycStatus(
                                customer,
                                KycStatus.DRAFT
                        );

        if (draft.isPresent()) {
            return buildResponse(
                    draft.get()
            );
        }

        Optional<CustomerApplication> pending =
                applicationRepository
                        .findByCustomerUserAndKycStatus(
                                customer,
                                KycStatus.PENDING_REVIEW
                        );

        if (pending.isPresent()) {

            throw new ApplicationAlreadyExistsException(
                    "Application already submitted and under review."
            );
        }

        Optional<CustomerApplication> rejected =
                applicationRepository
                        .findByCustomerUserAndKycStatus(
                                customer,
                                KycStatus.REJECTED
                        );

        if (rejected.isPresent()) {
            CustomerApplication rejectedApplication =
                    rejected.get();

            rejectedApplication.setKycStatus(
                    KycStatus.DRAFT
            );

            rejectedApplication =
                    applicationRepository.save(
                            rejectedApplication
                    );

            return buildResponse(
                    rejectedApplication
            );
        }

        CustomerApplication application =
                CustomerApplication
                        .builder()
                        .referenceNumber(
                                referenceNumberGenerator
                                        .generateReferenceNumber()
                        )
                        .customerUser(
                                customer
                        )
                        .aadhaarNumber(
                                customer.getAadhaarNumber()
                        )
                        .initiatedBy(
                                customer.getCustomerUserId()
                        )
                        .initiatedByRole(
                                "ROLE_CUSTOMER"
                        )
                        .kycStatus(
                                KycStatus.DRAFT
                        )
                        .build();

        application =
                applicationRepository
                        .save(
                                application
                        );

        return buildResponse(
                application
        );
    }

    private ApiResponse<KycApplicationResponse>
    buildResponse(
            CustomerApplication application
    ) {

        KycApplicationResponse data =
                new KycApplicationResponse(
                        application.getReferenceNumber(),
                        application.getCustomerUser()
                                .getCustomerUserId(),
                        application.getCustomerUser()
                                .getMobileNumber(),
                        application.getAadhaarNumber(),
                        application.getKycStatus()
                );

        return ApiResponse
                .<KycApplicationResponse>builder()
                .success(true)
                .status(201)
                .message(
                        "Application is ready for editing."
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

    @Override
    public ApiResponse<KycApplicationStatusResponse>
    getApplicationStatus(
            String referenceNumber
    ) {
        CustomerUser customer =
                getLoggedInCustomer();

        CustomerApplication application =
                applicationRepository
                        .findByReferenceNumberAndCustomerUser(
                                referenceNumber,
                                customer
                        )
                        .orElseThrow(
                                () ->
                                        new CustomerApplicationNotFoundException(
                                                "Application not found."
                                        )
                        );

        KycApplicationStatusResponse data =
                new KycApplicationStatusResponse(
                        application.getReferenceNumber(),
                        application.getKycStatus(),
                        application.getRejectionReason(),
                        application.getSubmittedAt(),
                        application.getReviewedAt()
                );

        return ApiResponse
                .<KycApplicationStatusResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Application status fetched successfully."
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
    public ApiResponse<
            List<CustomerDashboardItemResponse>>
    getCustomerDashboard() {
        CustomerUser customer =
                getLoggedInCustomer();

        List<CustomerDashboardItemResponse> data =
                applicationRepository
                        .findByCustomerUserOrderByUpdatedDateDesc(
                                customer
                        )
                        .stream()
                        .map(application ->
                                new CustomerDashboardItemResponse(
                                        application.getReferenceNumber(),
                                        resolveCustomerId(
                                                application
                                        ),
                                        application.getKycStatus(),
                                        application.getSubmittedAt(),
                                        application.getReviewedAt(),
                                        application.getRejectionReason()
                                )
                        )
                        .toList();

        return ApiResponse
                .<List<CustomerDashboardItemResponse>>
                        builder()
                .success(true)
                .status(200)
                .message(
                        "Customer dashboard data fetched successfully."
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

    private String
    resolveCustomerId(
            CustomerApplication application
    ) {
        if (application.getCustomerId() != null
                && !application.getCustomerId()
                .isBlank()) {
            return application.getCustomerId();
        }

        return customerRepository
                .findByApplication(
                        application
                )
                .map(Customer::getCustomerId)
                .orElse(null);
    }

    @Override
    public ApiResponse<StaffDashboardResponse>
    getStaffDashboard() {
        StaffDashboardResponse data =
                new StaffDashboardResponse(
                        applicationRepository.countByKycStatus(
                                KycStatus.PENDING_REVIEW
                        ),
                        applicationRepository.countByKycStatus(
                                KycStatus.APPROVED
                        ),
                        applicationRepository.countByKycStatus(
                                KycStatus.REJECTED
                        ),
                        applicationRepository.count()
                );

        return ApiResponse
                .<StaffDashboardResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Staff dashboard data fetched successfully."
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

    private CustomerUser
    getLoggedInCustomer() {

        String mobileNumber =
                SecurityContextHolder
                        .getContext()
                        .getAuthentication()
                        .getName();

        return customerUserRepository
                .findByMobileNumber(
                        mobileNumber
                )
                .orElseThrow(
                        () ->
                                new CustomerNotFoundException(
                                        "Customer not found."
                                )
                );
    }
}
