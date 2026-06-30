package com.bank.customer.onboarding.auth.controller;

import com.bank.customer.onboarding.auth.dto.request.StaffLoginRequest;
import com.bank.customer.onboarding.auth.dto.response.StaffLoginResponseData;
import com.bank.customer.onboarding.auth.service.StaffAuthService;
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

@RestController
@RequestMapping("/api/v1/staff/auth")
@RequiredArgsConstructor
@Tag(name = "Staff Authentication", description = "Staff login and logout APIs")
public class StaffAuthController {

    private final StaffAuthService staffAuthService;

    @Operation(summary = "Staff login", description = "Authenticates staff and returns JWT token")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Login successful"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid credentials")
    })
    @PostMapping("/login")
    public ApiResponse<StaffLoginResponseData> login(
            @Valid @RequestBody StaffLoginRequest request) {

        return staffAuthService.login(request);
    }

    @Operation(summary = "Staff logout", description = "Logs out staff session on client side")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Logout response returned")
    })
    @PostMapping("/logout")
    public ApiResponse<String> logout() {
        return staffAuthService.logout();
    }
}
