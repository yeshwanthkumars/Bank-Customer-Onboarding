package com.bank.customer.onboarding.kyc.controller;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDashboardItemResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationStatusResponse;
import com.bank.customer.onboarding.kyc.service.KycApplicationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping(
        "/api/v1/customer/application"
)
@Tag(name = "KYC Application", description = "Customer KYC application lifecycle APIs")
@SecurityRequirement(name = "bearerAuth")
public class KycApplicationController {

    private final KycApplicationService
            applicationService;

    @Operation(summary = "Create application", description = "Creates a new application or reopens rejected one as draft")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application created"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<KycApplicationResponse>
    createApplication() {

        return applicationService
                .createApplication();
    }

    @Operation(summary = "Get application status", description = "Returns status and rejection reason for application")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Status fetched"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Application not found")
    })
    @GetMapping(
            "/{referenceNumber}/status"
    )
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<KycApplicationStatusResponse>
    getApplicationStatus(
            @PathVariable
            String referenceNumber
    ) {
        return applicationService
                .getApplicationStatus(
                        referenceNumber
                );
    }

    @Operation(summary = "Customer dashboard", description = "Returns customer dashboard applications list")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Dashboard fetched")
    })
    @GetMapping(
            "/dashboard"
    )
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<
            List<CustomerDashboardItemResponse>>
    getCustomerDashboard() {
        return applicationService
                .getCustomerDashboard();
    }
}
