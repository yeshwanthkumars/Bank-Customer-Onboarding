package com.bank.customer.onboarding.kyc.service.impl;

import com.bank.customer.onboarding.address.entity.ApplicationAddress;
import com.bank.customer.onboarding.address.repository.ApplicationAddressRepository;
import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.auth.respository.CustomerUserRepository;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.document.entity.ApplicationDocument;
import com.bank.customer.onboarding.document.repository.ApplicationDocumentRepository;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.CustomerNotFoundException;
import com.bank.customer.onboarding.kyc.dto.response.ApplicationAddressDetailResponse;
import com.bank.customer.onboarding.kyc.dto.response.ApplicationDocumentDetailResponse;
import com.bank.customer.onboarding.kyc.dto.response.ApplicationFullDetailResponse;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import com.bank.customer.onboarding.kyc.service.ApplicationFullDetailService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Objects;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ApplicationFullDetailServiceImpl
        implements ApplicationFullDetailService {

    private final CustomerApplicationRepository applicationRepository;
    private final CustomerUserRepository customerUserRepository;
    private final ApplicationAddressRepository addressRepository;
    private final ApplicationDocumentRepository documentRepository;

    @Override
    public ApiResponse<ApplicationFullDetailResponse> getApplicationFullDetail(
            String referenceNumber
    ) {
        CustomerApplication application = getAccessibleApplication(referenceNumber);

        List<ApplicationAddressDetailResponse> addressDetails =
                addressRepository.findByApplication(application)
                        .stream()
                        .map(this::mapAddress)
                        .toList();

        List<ApplicationDocumentDetailResponse> documentDetails =
                documentRepository.findByApplication(application)
                        .stream()
                        .map(this::mapDocument)
                        .toList();

        ApplicationFullDetailResponse data =
                new ApplicationFullDetailResponse(
                        application.getReferenceNumber(),
                        application.getKycStatus(),
                        application.getCustomerUser().getCustomerUserId(),
                        application.getCustomerUser().getMobileNumber(),
                        application.getAadhaarNumber(),
                        application.getCustomerId(),
                        application.getFirstName(),
                        application.getLastName(),
                        application.getGuardianName(),
                        application.getDob(),
                        application.getEmail(),
                        application.getPanNumber(),
                        application.getSubmittedAt(),
                        application.getReviewedAt(),
                        application.getRejectionReason(),
                        addressDetails,
                        documentDetails
                );

        return ApiResponse.<ApplicationFullDetailResponse>builder()
                .success(true)
                .status(200)
                .message("Application full details fetched successfully.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .data(data)
                .build();
    }

    private CustomerApplication getAccessibleApplication(String referenceNumber) {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        boolean isCustomer = Objects.nonNull(authentication)
                && Objects.nonNull(authentication.getAuthorities())
                && authentication.getAuthorities().stream()
                .anyMatch(authority -> "ROLE_CUSTOMER".equals(authority.getAuthority()));

        if (!isCustomer) {
            return applicationRepository.findByReferenceNumber(referenceNumber)
                    .orElseThrow(() ->
                            new CustomerApplicationNotFoundException("Application not found."));
        }

        String mobileNumber = authentication.getName();

        CustomerUser customerUser = customerUserRepository.findByMobileNumber(mobileNumber)
                .orElseThrow(() ->
                        new CustomerNotFoundException("Customer not found."));

        return applicationRepository.findByReferenceNumberAndCustomerUser(referenceNumber, customerUser)
                .orElseThrow(() ->
                        new CustomerApplicationNotFoundException("Application not found."));
    }

    private ApplicationAddressDetailResponse mapAddress(ApplicationAddress address) {
        return new ApplicationAddressDetailResponse(
                address.getAddressType(),
                address.getAddressLine1(),
                address.getAddressLine2(),
                address.getCity(),
                address.getState(),
                address.getCountry(),
                address.getPincode()
        );
    }

    private ApplicationDocumentDetailResponse mapDocument(ApplicationDocument document) {
        return new ApplicationDocumentDetailResponse(
                document.getId(),
                document.getDocumentType(),
                document.getFileName(),
                document.getFileUrl(),
                document.getVersionNo(),
                document.getDocumentStatus(),
                document.getRejectionReason(),
                document.getUploadedAt()
        );
    }
}
