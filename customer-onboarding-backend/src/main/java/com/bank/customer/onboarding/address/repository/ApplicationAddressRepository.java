package com.bank.customer.onboarding.address.repository;

import com.bank.customer.onboarding.address.entity.ApplicationAddress;
import com.bank.customer.onboarding.common.enums.AddressType;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ApplicationAddressRepository extends JpaRepository<
        ApplicationAddress,
        Long> {

    boolean existsByApplicationAndAddressType(
            CustomerApplication application,
            AddressType addressType
    );

    List<ApplicationAddress> findByApplication(CustomerApplication application);


}
