package com.bank.customer.onboarding.customer.repository;

import com.bank.customer.onboarding.customer.entity.Customer;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository
        extends JpaRepository<
        Customer,
        Long> {

    boolean existsByApplication(
            CustomerApplication application
    );

    boolean existsByCustomerId(
            String customerId
    );

    Optional<Customer> findByApplication(
            CustomerApplication application
    );
}