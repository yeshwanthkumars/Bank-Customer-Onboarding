package com.bank.customer.onboarding.auth.service;

import com.bank.customer.onboarding.auth.dto.request.StaffLoginRequest;
import com.bank.customer.onboarding.auth.dto.response.StaffLoginResponseData;
import com.bank.customer.onboarding.common.response.ApiResponse;

public interface StaffAuthService {

    ApiResponse<StaffLoginResponseData> login(StaffLoginRequest request);

    ApiResponse<String> logout();
}
