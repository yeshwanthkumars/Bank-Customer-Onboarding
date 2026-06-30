package com.bank.customer.onboarding.audit.service;

import com.bank.customer.onboarding.audit.entity.CustomerLoginAuditLog;

import java.util.List;

public interface CustomerLoginAuditLogService {

    CustomerLoginAuditLog logLogin(
            Long customerUserId,
            String mobileNumber,
            String ipAddress,
            String loginStatus
    );

    List<CustomerLoginAuditLog> getLoginsByCustomerId(Long customerUserId);

    List<CustomerLoginAuditLog> getLoginsByMobileNumber(String mobileNumber);

    List<CustomerLoginAuditLog> getLoginsByStatus(String loginStatus);
}

