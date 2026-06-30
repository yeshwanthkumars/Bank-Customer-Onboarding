package com.bank.customer.onboarding.review.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RejectApplicationRequest(

        @NotBlank(
                message =
                        "Comments are required."
        )
        String comments
) {
}
