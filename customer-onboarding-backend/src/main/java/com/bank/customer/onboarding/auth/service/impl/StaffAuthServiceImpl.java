package com.bank.customer.onboarding.auth.service.impl;

import com.bank.customer.onboarding.auth.dto.request.StaffLoginRequest;
import com.bank.customer.onboarding.auth.dto.response.StaffLoginResponseData;
import com.bank.customer.onboarding.auth.entity.StaffUser;
import com.bank.customer.onboarding.auth.respository.StaffUserRepository;
import com.bank.customer.onboarding.auth.service.StaffAuthService;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.exception.InactiveStaffException;
import com.bank.customer.onboarding.exception.InvalidCredentialsException;
import com.bank.customer.onboarding.security.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class StaffAuthServiceImpl
        implements StaffAuthService {

    private final StaffUserRepository
            staffUserRepository;

    private final JwtService jwtService;

    @Override
    public ApiResponse<StaffLoginResponseData>
    login(
            StaffLoginRequest request
    ) {

        StaffUser staff =
                staffUserRepository
                        .findByLoginId(
                                request.loginId()
                        )
                        .orElseThrow(
                                () ->
                                        new InvalidCredentialsException(
                                                "Entered credentials are invalid."
                                        )
                        );

        if (!Boolean.TRUE.equals(
                staff.getActive())) {

            throw new InactiveStaffException(
                    "Staff account is inactive."
            );
        }

        if (!staff.getPassword()
                .equals(
                        request.password())) {

            throw new InvalidCredentialsException(
                    "Entered credentials are invalid."
            );
        }

        String token =
                jwtService
                        .generateStaffToken(
                                staff
                        );

        StaffLoginResponseData data =
                new StaffLoginResponseData(
                        token,
                        "Bearer",
                        3600,
                        staff.getFirstName(),
                        staff.getLastName(),
                        staff.getStaffId()
                );

        return ApiResponse
                .<StaffLoginResponseData>builder()
                .success(true)
                .status(200)
                .message(
                        "Login successful."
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
    public ApiResponse<String> logout() {

        return ApiResponse
                .<String>builder()
                .success(true)
                .status(200)
                .message(
                        "Logged out successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .build();
    }
}
