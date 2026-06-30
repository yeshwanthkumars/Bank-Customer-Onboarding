package com.bank.customer.onboarding.kyc.dto.request;


import jakarta.validation.constraints.*;

import java.time.LocalDate;

public record CustomerDetailsRequest(

        @NotBlank(
                message =
                        "First name is required."
        )
        @Size(
                max = 100,
                message =
                        "First name cannot exceed 100 characters."
        )
        String firstName,

        @NotBlank(
                message =
                        "Last name is required."
        )
        @Size(
                max = 100,
                message =
                        "Last name cannot exceed 100 characters."
        )
        String lastName,

        @NotBlank(
                message =
                        "Guardian name is required."
        )
        @Size(
                max = 100,
                message =
                        "Guardian name cannot exceed 100 characters."
        )
        String guardianName,

        @NotNull(
                message =
                        "Date of birth is required."
        )
        LocalDate dob,

        @Email(
                message =
                        "Invalid email format."
        )
        @NotBlank(
                message =
                        "Email is required."
        )
        String email,

        @Pattern(
                regexp =
                        "^[A-Z]{5}[0-9]{4}[A-Z]{1}$",
                message =
                        "Invalid PAN number."
        )
        String panNumber,

        @AssertTrue(
                message =
                        "Consent must be accepted."
        )
        Boolean consentAccepted
) {
}
