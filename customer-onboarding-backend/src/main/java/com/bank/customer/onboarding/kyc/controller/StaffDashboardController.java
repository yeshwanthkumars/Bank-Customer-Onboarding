package com.bank.customer.onboarding.kyc.controller;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.StaffDashboardResponse;
import com.bank.customer.onboarding.kyc.service.KycApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping(
        "/api/v1/staff/dashboard"
)
@Tag(name = "Staff Dashboard", description = "Staff dashboard and counters APIs")
@SecurityRequirement(name = "bearerAuth")
public class StaffDashboardController {

    private final KycApplicationService
            applicationService;

    @Operation(summary = "Get staff dashboard", description = "Returns dashboard summary for staff user")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Dashboard fetched"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "403", description = "Forbidden")
    })
    @GetMapping
    @PreAuthorize(
            "hasRole('STAFF')"
    )
    public ApiResponse<StaffDashboardResponse>
    getStaffDashboard() {
        return applicationService
                .getStaffDashboard();
    }
}
