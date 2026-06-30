package com.bank.customer.onboarding.aadhaar.service;

import com.bank.customer.onboarding.aadhaar.dto.request.AadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.request.VerifyAadhaarOtpRequest;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarOtpData;
import com.bank.customer.onboarding.aadhaar.dto.response.AadhaarVerificationData;
import com.bank.customer.onboarding.common.response.ApiResponse;

public interface AadhaarService {

    ApiResponse<AadhaarOtpData> generateOtp(AadhaarOtpRequest request);

    ApiResponse<AadhaarVerificationData> verifyOtp(VerifyAadhaarOtpRequest request);
}