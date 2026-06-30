package com.bank.customer.onboarding.kyc.service;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.SubmitApplicationResponse;

public interface ApplicationSubmissionService {

    ApiResponse<SubmitApplicationResponse>
    submitApplication(
            String referenceNumber
    );
}
