package com.bank.customer.onboarding.kyc.service;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.request.CustomerDetailsRequest;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDetailsResponse;

public interface CustomerDetailsService {

    ApiResponse<CustomerDetailsResponse>
    saveCustomerDetails(
            String referenceNumber,
            CustomerDetailsRequest request
    );
}