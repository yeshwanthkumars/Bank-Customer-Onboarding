package com.bank.customer.onboarding.address.dto.request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

public record SaveAddressRequest(

        @Valid
        @NotNull(message = "Permanent address is required.")
        AddressRequest permanentAddress,

        AddressRequest communicationAddress,

        Boolean sameAsPermanent
) {
}
