package com.bank.customer.onboarding.aadhaar.service.impl;

import com.bank.customer.onboarding.aadhaar.dto.request.AadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.request.VerifyAadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarOtpData;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarVerificationData;
import com.bank.customer.onboarding.aadhaar.service.AadhaarService;
import com.bank.customer.onboarding.aadhaar.util.AadhaarOtpStore;
import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.auth.respository.CustomerUserRepository;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.exception.AadhaarAlreadyVerifiedException;
import com.bank.customer.onboarding.exception.InvalidAadhaarOtpException;
import com.bank.customer.onboarding.security.principal.CustomUserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class AadhaarServiceImpl
        implements AadhaarService {

    private final CustomerUserRepository
            customerUserRepository;

    private final AadhaarOtpStore
            aadhaarOtpStore;

    @Override
    public ApiResponse<AadhaarOtpData>
    generateOtp(
            AadhaarOtpRequest request
    ) {

        Long customerUserId =
                getCustomerUserId();

        CustomerUser customer =
                customerUserRepository
                        .findById(
                                customerUserId
                        )
                        .orElseThrow();

        if (Boolean.TRUE.equals(
                customer.getAadhaarVerified()
        )) {

            throw new AadhaarAlreadyVerifiedException(
                    "Aadhaar is already verified."
            );
        }

        String otp =
                String.valueOf(
                        ThreadLocalRandom
                                .current()
                                .nextInt(
                                        100000,
                                        999999
                                )
                );

        aadhaarOtpStore.saveOtp(
                request.aadhaarNumber(),
                otp
        );

        AadhaarOtpData data =
                new AadhaarOtpData(
                        customer.getMobileNumber(),
                        request.aadhaarNumber(),
                        otp,
                        120
                );

        return ApiResponse
                .<AadhaarOtpData>builder()
                .success(true)
                .status(200)
                .message(
                        "OTP generated successfully."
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
    public ApiResponse<AadhaarVerificationData>
    verifyOtp(
            VerifyAadhaarOtpRequest request
    ) {

        Long customerUserId =
                getCustomerUserId();

        CustomerUser customer =
                customerUserRepository
                        .findById(
                                customerUserId
                        )
                        .orElseThrow();

        String storedOtp =
                aadhaarOtpStore
                        .getOtp(
                                request.aadhaarNumber()
                        );

        if (storedOtp == null
                || !storedOtp.equals(
                request.otp()
        )) {

            throw new InvalidAadhaarOtpException(
                    "Entered OTP is invalid."
            );
        }

        customer.setAadhaarNumber(
                request.aadhaarNumber()
        );

        customer.setAadhaarVerified(
                true
        );

        customer.setAadhaarVerifiedAt(
                LocalDateTime.now()
        );

        customerUserRepository
                .save(customer);

        aadhaarOtpStore.removeOtp(
                request.aadhaarNumber()
        );

        AadhaarVerificationData data =
                new AadhaarVerificationData(
                        customer.getMobileNumber(),
                        customer.getAadhaarNumber(),
                        true
                );

        return ApiResponse
                .<AadhaarVerificationData>builder()
                .success(true)
                .status(200)
                .message(
                        "Aadhaar verified successfully."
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

    private Long getCustomerUserId() {

        UsernamePasswordAuthenticationToken
                authentication =
                (UsernamePasswordAuthenticationToken)
                        SecurityContextHolder
                                .getContext()
                                .getAuthentication();

        CustomUserPrincipal principal =
                (CustomUserPrincipal)
                        authentication
                                .getPrincipal();

        String mobileNumber =
                principal.getUsername();

        return customerUserRepository
                .findByMobileNumber(
                        mobileNumber
                )
                .orElseThrow()
                .getCustomerUserId();
    }
}