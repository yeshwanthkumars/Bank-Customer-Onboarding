package com.bank.customer.onboarding.auth.controller;

import com.bank.customer.onboarding.auth.dto.request.CustomerLoginRequest;
import com.bank.customer.onboarding.auth.dto.request.VerifyOtpRequest;
import com.bank.customer.onboarding.auth.dto.response.LoginOtpData;
import com.bank.customer.onboarding.auth.dto.response.LoginResponseData;
import com.bank.customer.onboarding.auth.service.CustomerAuthService;
import com.bank.customer.onboarding.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/customer/auth")
@RequiredArgsConstructor
@Tag(name = "Customer Authentication", description = "Customer login, OTP verification and logout APIs")
public class CustomerAuthController {

    private final CustomerAuthService service;

    @Operation(summary = "Generate login OTP", description = "Generates an OTP for customer mobile-based login")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "OTP generated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request payload")
    })
    @PostMapping("/login")
    public ApiResponse<LoginOtpData> login(
            @Valid
            @RequestBody
            CustomerLoginRequest request
    ) {

        return service.login(request);
    }

    @Operation(summary = "Verify login OTP", description = "Verifies OTP and issues JWT token for customer")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "OTP verified successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid OTP or payload")
    })
    @PostMapping("/verify-otp")
    public ApiResponse<LoginResponseData>
    verifyOtp(
            @Valid
            @RequestBody
            VerifyOtpRequest request
    ) {

        return service.verifyOtp(request);
    }

    @Operation(summary = "Customer logout", description = "Logs out customer session on client side")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Logout response returned")
    })
    @PostMapping("/logout")
    public ApiResponse<String> logout() {

        return ApiResponse.<String>builder()
                .success(true)
                .status(200)
                .message("Logged out successfully.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .build();
    }
}
