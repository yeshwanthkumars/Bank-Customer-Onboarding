package com.bank.customer.onboarding.auth.respository;

import com.bank.customer.onboarding.auth.entity.CustomerUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerUserRepository extends JpaRepository<CustomerUser, Long> {

    Optional<CustomerUser> findByMobileNumber(
            String mobileNumber
    );


}
