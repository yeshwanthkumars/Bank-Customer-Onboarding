package com.bank.customer.onboarding.kyc.controller;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.ApplicationFullDetailResponse;
import com.bank.customer.onboarding.kyc.service.ApplicationFullDetailService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/application")
@Tag(name = "Application Full Detail", description = "Full application detail API for customer and staff")
@SecurityRequirement(name = "bearerAuth")
public class ApplicationFullDetailController {

    private final ApplicationFullDetailService applicationFullDetailService;

    @Operation(summary = "Get application full detail", description = "Returns customer details, addresses and documents for a reference number")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Full details fetched"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Application not found")
    })
    @GetMapping("/{referenceNumber}/full-details")
    @PreAuthorize("hasAnyRole('CUSTOMER','STAFF')")
    public ApiResponse<ApplicationFullDetailResponse> getApplicationFullDetail(
            @PathVariable String referenceNumber
    ) {
        return applicationFullDetailService.getApplicationFullDetail(referenceNumber);
    }
}

