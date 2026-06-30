package com.bank.customer.onboarding.address.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record AddressRequest(

        @NotBlank(
                message =
                        "Address line1 is required."
        )
        String addressLine1,

        String addressLine2,

        @NotBlank(
                message =
                        "City is required."
        )
        String city,

        @NotBlank(
                message =
                        "State is required."
        )
        String state,

        @NotBlank(
                message =
                        "Country is required."
        )
        String country,

        @Pattern(
                regexp = "^[0-9]{6}$",
                message =
                        "Pincode should contain 6 digits."
        )
        String pincode
) {
}
