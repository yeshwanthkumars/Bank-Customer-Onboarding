package com.bank.customer.onboarding.kyc.controller;

import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.kyc.dto.request.CustomerDetailsRequest;
import com.bank.customer.onboarding.kyc.dto.response.CustomerDetailsResponse;
import com.bank.customer.onboarding.kyc.service.CustomerDetailsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/customer/application")
@Tag(name = "Customer Details", description = "Customer personal details update APIs")
@SecurityRequirement(name = "bearerAuth")
public class CustomerDetailsController {

    private final CustomerDetailsService
            customerDetailsService;

    @Operation(summary = "Save customer details", description = "Creates or updates customer details for draft application")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Details saved"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation failed"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PutMapping("/{referenceNumber}/details")
    @PreAuthorize(
            "hasRole('CUSTOMER')"
    )
    public ApiResponse<CustomerDetailsResponse>
    saveCustomerDetails(
            @PathVariable
            String referenceNumber,

            @Valid
            @RequestBody
            CustomerDetailsRequest request
    ) {

        return customerDetailsService
                .saveCustomerDetails(
                        referenceNumber,
                        request
                );
    }
}
