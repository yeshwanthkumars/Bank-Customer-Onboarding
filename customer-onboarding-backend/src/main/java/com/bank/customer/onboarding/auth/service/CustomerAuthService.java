package com.bank.customer.onboarding.auth.service;

import com.bank.customer.onboarding.auth.dto.request.CustomerLoginRequest;
import com.bank.customer.onboarding.auth.dto.request.VerifyOtpRequest;
import com.bank.customer.onboarding.auth.dto.response.LoginOtpData;
import com.bank.customer.onboarding.auth.dto.response.LoginResponseData;
import com.bank.customer.onboarding.common.response.ApiResponse;

public interface CustomerAuthService {

    ApiResponse<LoginOtpData> login(
            CustomerLoginRequest request
    );

    ApiResponse<LoginResponseData> verifyOtp(
            VerifyOtpRequest request
    );

    ApiResponse<String> logout();
}
