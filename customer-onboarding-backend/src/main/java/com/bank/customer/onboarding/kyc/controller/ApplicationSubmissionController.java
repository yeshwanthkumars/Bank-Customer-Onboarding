package com.bank.customer.onboarding.kyc.controller;


import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.SubmitApplicationResponse;
import com.bank.customer.onboarding.kyc.service.ApplicationSubmissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/customer/application")
@Tag(name = "Application Submission", description = "Customer submit and resubmit APIs")
@SecurityRequirement(name = "bearerAuth")
public class ApplicationSubmissionController {

    private final ApplicationSubmissionService submissionService;

    @Operation(summary = "Submit application", description = "Validates and submits draft application for staff review")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application submitted"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation failed")
    })
    @PostMapping("/{referenceNumber}/submit")
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<SubmitApplicationResponse> submitApplication(

            @PathVariable
            String referenceNumber
    ) {

        return submissionService
                .submitApplication(
                        referenceNumber
                );
    }

    @Operation(summary = "Resubmit application", description = "Resubmits corrected draft application after rejection")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application resubmitted"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation failed")
    })
    @PostMapping("/{referenceNumber}/resubmit")
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<SubmitApplicationResponse> resubmitApplication(

            @PathVariable
            String referenceNumber
    ) {

        return submissionService
                .submitApplication(
                        referenceNumber
                );
    }
}
