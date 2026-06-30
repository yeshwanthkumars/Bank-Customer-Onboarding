package com.bank.customer.onboarding.audit.repository;

import com.bank.customer.onboarding.audit.entity.CustomerLoginAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CustomerLoginAuditLogRepository extends JpaRepository<CustomerLoginAuditLog, Long> {

    List<CustomerLoginAuditLog> findByCustomerUserId(Long customerUserId);

    List<CustomerLoginAuditLog> findByMobileNumber(String mobileNumber);

    List<CustomerLoginAuditLog> findByLoginStatus(String loginStatus);
}

