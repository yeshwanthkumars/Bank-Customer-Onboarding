package com.bank.customer.onboarding.kyc.dto.response;

import com.bank.customer.onboarding.common.enums.AddressType;

public record ApplicationAddressDetailResponse(
        AddressType addressType,
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String country,
        String pincode
) {
}

