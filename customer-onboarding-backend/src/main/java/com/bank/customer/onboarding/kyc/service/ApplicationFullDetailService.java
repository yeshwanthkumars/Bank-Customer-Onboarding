package com.bank.customer.onboarding.kyc.service;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.ApplicationFullDetailResponse;

public interface ApplicationFullDetailService {

    ApiResponse<ApplicationFullDetailResponse> getApplicationFullDetail(
            String referenceNumber
    );
}

