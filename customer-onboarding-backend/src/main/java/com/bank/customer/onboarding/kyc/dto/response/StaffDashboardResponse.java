package com.bank.customer.onboarding.kyc.dto.response;

public record StaffDashboardResponse(
        long pendingReviewCount,
        long approvedCount,
        long rejectedCount,
        long totalApplications
) {
}

