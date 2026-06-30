package com.bank.customer.onboarding.review.service;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.review.dto.request.RejectApplicationRequest;
import com.bank.customer.onboarding.review.dto.response.ApplicationDetailResponse;
import com.bank.customer.onboarding.review.dto.response.ApplicationSummaryResponse;
import com.bank.customer.onboarding.review.dto.response.ApprovalResponse;
import com.bank.customer.onboarding.review.dto.response.RejectionResponse;

import java.util.List;

public interface StaffReviewService {

    ApiResponse<List<ApplicationSummaryResponse>>
    getPendingApplications();

    ApiResponse<List<ApplicationSummaryResponse>>
    getApprovedApplications();

    ApiResponse<List<ApplicationSummaryResponse>>
    getRejectedApplications();

    ApiResponse<ApplicationDetailResponse>
    getApplicationDetails(
            String referenceNumber
    );

    ApiResponse<ApprovalResponse>
    approveApplication(
            String referenceNumber
    );

    ApiResponse<RejectionResponse>
    rejectApplication(
            String referenceNumber,
            RejectApplicationRequest request
    );
}
