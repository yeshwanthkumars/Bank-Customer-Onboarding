package com.bank.customer.onboarding.review.controller;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.review.dto.request.RejectApplicationRequest;
import com.bank.customer.onboarding.review.dto.response.ApplicationDetailResponse;
import com.bank.customer.onboarding.review.dto.response.ApplicationSummaryResponse;
import com.bank.customer.onboarding.review.dto.response.ApprovalResponse;
import com.bank.customer.onboarding.review.dto.response.RejectionResponse;
import com.bank.customer.onboarding.review.service.StaffReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/staff/applications")
@PreAuthorize("hasRole('STAFF')")
@Tag(name = "Staff Review", description = "Staff application review APIs")
@SecurityRequirement(name = "bearerAuth")
public class StaffReviewController {

    private final StaffReviewService
            reviewService;

    @Operation(summary = "Get pending applications", description = "Returns applications waiting for staff review")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Pending applications fetched")
    })
    @GetMapping("/pending")
    public ApiResponse<
                List<ApplicationSummaryResponse>>
    getPendingApplications() {

        return reviewService
                .getPendingApplications();
    }

    @Operation(summary = "Get approved applications", description = "Returns approved applications")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Approved applications fetched")
    })
    @GetMapping("/approved")
    public ApiResponse<
            List<ApplicationSummaryResponse>>
    getApprovedApplications() {

        return reviewService
                .getApprovedApplications();
    }

    @Operation(summary = "Get rejected applications", description = "Returns rejected applications")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Rejected applications fetched")
    })
    @GetMapping("/rejected")
    public ApiResponse<
            List<ApplicationSummaryResponse>>
    getRejectedApplications() {

        return reviewService
                .getRejectedApplications();
    }

    @Operation(summary = "Get application details", description = "Returns full application details by reference number")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application details fetched"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Application not found")
    })
    @GetMapping("/{referenceNumber}")
    public ApiResponse<
            ApplicationDetailResponse>
    getApplicationDetails(
            @PathVariable
            String referenceNumber
    ) {

        return reviewService
                .getApplicationDetails(
                        referenceNumber
                );
    }

    @Operation(summary = "Approve application", description = "Approves application and creates customer record")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application approved"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid status transition")
    })
    @PostMapping(
            "/{referenceNumber}/approve"
    )
    public ApiResponse<
            ApprovalResponse>
    approveApplication(
            @PathVariable
            String referenceNumber
    ) {

        return reviewService
                .approveApplication(
                        referenceNumber
                );
    }

    @Operation(summary = "Reject application", description = "Rejects application with rejection comments")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Application rejected"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid request")
    })
    @PostMapping(
            "/{referenceNumber}/reject"
    )
    public ApiResponse<
            RejectionResponse>
    rejectApplication(

            @PathVariable
            String referenceNumber,

            @Valid
            @RequestBody
            RejectApplicationRequest request
    ) {

        return reviewService
                .rejectApplication(
                        referenceNumber,
                        request
                );
    }
}
