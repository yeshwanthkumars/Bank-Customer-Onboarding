package com.bank.customer.onboarding.audit.service.impl;

import com.bank.customer.onboarding.audit.entity.CustomerLoginAuditLog;
import com.bank.customer.onboarding.audit.repository.CustomerLoginAuditLogRepository;
import com.bank.customer.onboarding.audit.service.CustomerLoginAuditLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerLoginAuditLogServiceImpl implements CustomerLoginAuditLogService {

    private final CustomerLoginAuditLogRepository loginAuditLogRepository;

    @Override
    public CustomerLoginAuditLog logLogin(
            Long customerUserId,
            String mobileNumber,
            String ipAddress,
            String loginStatus
    ) {

        CustomerLoginAuditLog loginAuditLog = CustomerLoginAuditLog
                .builder()
                .customerUserId(customerUserId)
                .mobileNumber(mobileNumber)
                .loginTime(LocalDateTime.now())
                .ipAddress(ipAddress)
                .loginStatus(loginStatus)
                .build();

        return loginAuditLogRepository.save(loginAuditLog);
    }

    @Override
    public List<CustomerLoginAuditLog> getLoginsByCustomerId(Long customerUserId) {
        return loginAuditLogRepository.findByCustomerUserId(customerUserId);
    }

    @Override
    public List<CustomerLoginAuditLog> getLoginsByMobileNumber(String mobileNumber) {
        return loginAuditLogRepository.findByMobileNumber(mobileNumber);
    }

    @Override
    public List<CustomerLoginAuditLog> getLoginsByStatus(String loginStatus) {
        return loginAuditLogRepository.findByLoginStatus(loginStatus);
    }
}

