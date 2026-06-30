package com.bank.customer.onboarding.address.service;

import com.bank.customer.onboarding.address.dto.request.SaveAddressRequest;
import com.bank.customer.onboarding.address.dto.response.SaveAddressResponse;
import com.bank.customer.onboarding.common.response.ApiResponse;

public interface AddressService {

    ApiResponse<SaveAddressResponse> saveAddresses(
            String referenceNumber,
            SaveAddressRequest request
    );
}
