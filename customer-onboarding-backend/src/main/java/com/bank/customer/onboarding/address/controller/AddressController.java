package com.bank.customer.onboarding.address.controller;

import com.bank.customer.onboarding.address.dto.request.SaveAddressRequest;
import com.bank.customer.onboarding.address.dto.response.SaveAddressResponse;
import com.bank.customer.onboarding.address.service.AddressService;
import com.bank.customer.onboarding.common.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/customer/application")
@Tag(name = "Address", description = "Customer address save APIs")
@SecurityRequirement(name = "bearerAuth")
public class AddressController {

    private final AddressService addressService;

    @Operation(summary = "Save addresses", description = "Saves permanent and communication address for draft application")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Address saved"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid payload or status")
    })
    @PostMapping("/{referenceNumber}/addresses")
    public ApiResponse<SaveAddressResponse> saveAddresses(
            @PathVariable
            String referenceNumber,
            @Valid
            @RequestBody
            SaveAddressRequest request
    ) {

        return addressService
                .saveAddresses(
                        referenceNumber,
                        request
                );
    }
}
