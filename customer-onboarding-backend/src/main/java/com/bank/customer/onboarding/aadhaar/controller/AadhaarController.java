package com.bank.customer.onboarding.aadhaar.controller;

import com.bank.customer.onboarding.aadhaar.dto.request.AadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.request.VerifyAadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarOtpData;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarVerificationData;
import com.bank.customer.onboarding.aadhaar.service.AadhaarService;
import com.bank.customer.onboarding.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/customer/aadhaar")
@Tag(name = "Aadhaar Verification", description = "Aadhaar OTP generation and verification APIs")
@SecurityRequirement(name = "bearerAuth")
public class AadhaarController {

    private final AadhaarService
            aadhaarService;

    @Operation(summary = "Generate Aadhaar OTP", description = "Generates OTP for Aadhaar number verification")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "OTP generated"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid Aadhaar request")
    })
    @PostMapping(
            "/generate-otp"
    )
    public ApiResponse<AadhaarOtpData>
    generateOtp(
            @Valid
            @RequestBody
            AadhaarOtpRequest request
    ) {

        return aadhaarService
                .generateOtp(
                        request
                );
    }

    @Operation(summary = "Verify Aadhaar OTP", description = "Verifies Aadhaar OTP and marks Aadhaar as verified")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Aadhaar verified"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid OTP")
    })
    @PostMapping(
            "/verify-otp"
    )
    public ApiResponse<AadhaarVerificationData>
    verifyOtp(
            @Valid
            @RequestBody
            VerifyAadhaarOtpRequest request
    ) {

        return aadhaarService
                .verifyOtp(
                        request
                );
    }
}
