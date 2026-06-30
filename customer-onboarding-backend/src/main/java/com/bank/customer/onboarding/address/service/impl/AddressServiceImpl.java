package com.bank.customer.onboarding.address.service.impl;

import com.bank.customer.onboarding.address.dto.request.AddressRequest;
import com.bank.customer.onboarding.address.dto.request.SaveAddressRequest;
import com.bank.customer.onboarding.address.dto.response.AddressResponse;
import com.bank.customer.onboarding.address.dto.response.SaveAddressResponse;
import com.bank.customer.onboarding.address.entity.ApplicationAddress;
import com.bank.customer.onboarding.address.repository.ApplicationAddressRepository;
import com.bank.customer.onboarding.address.service.AddressService;
import com.bank.customer.onboarding.common.enums.AddressType;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.exception.CommunicationAddressRequiredException;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.InvalidApplicationStatusException;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AddressServiceImpl implements AddressService {

    private final CustomerApplicationRepository applicationRepository;

    private final ApplicationAddressRepository addressRepository;

    @Override
    public ApiResponse<SaveAddressResponse> saveAddresses(
            String referenceNumber,
            SaveAddressRequest request
    ) {

        CustomerApplication application =
                applicationRepository
                        .findByReferenceNumber(
                                referenceNumber
                        )
                        .orElseThrow(
                                () ->
                                        new CustomerApplicationNotFoundException(
                                                "Application not found."
                                        )
                        );

        if (application.getKycStatus()
                != KycStatus.DRAFT) {

            throw new InvalidApplicationStatusException(
                    "Address can be saved only for DRAFT applications."
            );
        }

        // Delete existing addresses to allow updates during resubmit flow
        addressRepository.deleteAll(
                addressRepository
                        .findByApplication(
                                application
                        )
        );

        saveAddress(
                application,
                AddressType.PERMANENT,
                request.permanentAddress()
        );

        if (Boolean.TRUE.equals(
                request.sameAsPermanent()
        )) {

            saveAddress(
                    application,
                    AddressType.COMMUNICATION,
                    request.permanentAddress()
            );
        }
        else {

            if (request
                    .communicationAddress()
                    == null) {

                throw new CommunicationAddressRequiredException(
                        "Communication address is required."
                );
            }

            saveAddress(
                    application,
                    AddressType.COMMUNICATION,
                    request.communicationAddress()
            );
        }

        List<AddressResponse>
                responses =
                addressRepository
                        .findByApplication(
                                application
                        )
                        .stream()
                        .map(
                                this::buildResponse
                        )
                        .toList();

        SaveAddressResponse data =
                new SaveAddressResponse(
                        referenceNumber,
                        request.sameAsPermanent(),
                        responses
                );

        return ApiResponse
                .<SaveAddressResponse>
                        builder()
                .success(true)
                .status(200)
                .message(
                        "Address saved successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(data)
                .build();
    }

    private void saveAddress(
            CustomerApplication application,
            AddressType addressType,
            AddressRequest request
    ) {

        ApplicationAddress address =
                ApplicationAddress
                        .builder()
                        .application(
                                application
                        )
                        .addressType(
                                addressType
                        )
                        .addressLine1(
                                request.addressLine1()
                        )
                        .addressLine2(
                                request.addressLine2()
                        )
                        .city(
                                request.city()
                        )
                        .state(
                                request.state()
                        )
                        .country(
                                request.country()
                        )
                        .pincode(
                                request.pincode()
                        )
                        .build();

        addressRepository.save(
                address
        );
    }

    private AddressResponse
    buildResponse(
            ApplicationAddress address
    ) {

        return new AddressResponse(
                address.getAddressType(),
                address.getAddressLine1(),
                address.getAddressLine2(),
                address.getCity(),
                address.getState(),
                address.getCountry(),
                address.getPincode()
        );
    }
}
