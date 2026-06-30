package com.bank.customer.onboarding.address.dto.response;

import com.bank.customer.onboarding.common.enums.AddressType;

public record AddressResponse(

        AddressType addressType,
        String addressLine1,
        String addressLine2,
        String city,
        String state,
        String country,
        String pincode
) {
}
