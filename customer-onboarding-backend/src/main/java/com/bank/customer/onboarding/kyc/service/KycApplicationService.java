package com.bank.customer.onboarding.kyc.service;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDashboardItemResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationResponse;
import com.bank.customer.onboarding.kyc.dto.response.KycApplicationStatusResponse;
import com.bank.customer.onboarding.kyc.dto.response.StaffDashboardResponse;

import java.util.List;

public interface KycApplicationService {

    ApiResponse<KycApplicationResponse>
    createApplication();

    ApiResponse<KycApplicationStatusResponse>
    getApplicationStatus(
            String referenceNumber
    );

    ApiResponse<List<CustomerDashboardItemResponse>>
    getCustomerDashboard();

    ApiResponse<StaffDashboardResponse>
    getStaffDashboard();
}