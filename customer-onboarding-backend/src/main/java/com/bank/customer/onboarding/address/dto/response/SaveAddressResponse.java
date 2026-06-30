package com.bank.customer.onboarding.address.dto.response;

import java.util.List;


public record SaveAddressResponse(

        String referenceNumber,
        Boolean sameAsPermanent,
        List<AddressResponse> addresses
) {
}
