package com.bank.customer.onboarding.auth.service.impl;

import com.bank.customer.onboarding.auth.dto.request.CustomerLoginRequest;
import com.bank.customer.onboarding.auth.dto.request.VerifyOtpRequest;
import com.bank.customer.onboarding.auth.dto.response.LoginOtpData;
import com.bank.customer.onboarding.auth.dto.response.LoginResponseData;
import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.auth.respository.CustomerUserRepository;
import com.bank.customer.onboarding.auth.service.CustomerAuthService;
import com.bank.customer.onboarding.auth.service.OtpService;
import com.bank.customer.onboarding.audit.service.CustomerLoginAuditLogService;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.exception.InvalidOtpException;
import com.bank.customer.onboarding.security.service.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Instant;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CustomerAuthServiceImpl
        implements CustomerAuthService {

    private final CustomerUserRepository customerUserRepository;
    private final OtpService otpService;
    private final JwtService jwtService;
    private final CustomerLoginAuditLogService loginAuditLogService;

    @Override
    public ApiResponse<LoginOtpData> login(
            CustomerLoginRequest request) {

        String mobileNumber =
                request.mobileNumber();

        CustomerUser customer =
                customerUserRepository
                        .findByMobileNumber(mobileNumber)
                        .orElse(null);

        if (customer == null) {

            customer = CustomerUser.builder()
                    .mobileNumber(mobileNumber)
                    .build();

            customerUserRepository.save(customer);
        }

        String otp =
                otpService.generateOtp(mobileNumber);

        LoginOtpData data =
                new LoginOtpData(
                        otp,
                        mobileNumber,
                        120
                );

        return ApiResponse
                .<LoginOtpData>builder()
                .success(true)
                .status(200)
                .message("OTP sent successfully.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .data(data)
                .build();
    }

    @Override
    public ApiResponse<LoginResponseData>
    verifyOtp(
            VerifyOtpRequest request) {

        String mobileNumber =
                request.mobileNumber();

        boolean validOtp =
                otpService.verifyOtp(
                        mobileNumber,
                        request.otp());

        String ipAddress = getClientIpAddress();

        if (!validOtp) {

            // Log failed login attempt
            loginAuditLogService.logLogin(
                    null,
                    mobileNumber,
                    ipAddress,
                    "FAILED"
            );

            throw new InvalidOtpException(
                    "Entered OTP is invalid. Please try again.");
        }

        CustomerUser customer =
                customerUserRepository
                        .findByMobileNumber(
                                mobileNumber)
                        .orElseThrow(
                                () ->
                                        new RuntimeException(
                                                "Customer not found"));

        String token =
                jwtService.generateToken(
                        customer.getCustomerUserId(),
                        mobileNumber);

        otpService.removeOtp(
                mobileNumber);

        // Log successful login attempt
        loginAuditLogService.logLogin(
                customer.getCustomerUserId(),
                mobileNumber,
                ipAddress,
                "SUCCESS"
        );

        LoginResponseData data =
                new LoginResponseData(
                        token,
                        "Bearer",
                        3600,
                        mobileNumber,
                        false
                );

        return ApiResponse
                .<LoginResponseData>builder()
                .success(true)
                .status(200)
                .message("Login successful.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .data(data)
                .build();
    }

    private String getClientIpAddress() {
        try {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder
                            .getRequestAttributes();

            if (attributes == null) {
                return "UNKNOWN";
            }

            HttpServletRequest request =
                    attributes.getRequest();

            String xForwardedFor =
                    request.getHeader("X-Forwarded-For");

            if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
                return xForwardedFor.split(",")[0].trim();
            }

            String xRealIp =
                    request.getHeader("X-Real-IP");

            if (xRealIp != null && !xRealIp.isEmpty()) {
                return xRealIp;
            }

            return request.getRemoteAddr();
        } catch (Exception e) {
            return "UNKNOWN";
        }
    }

    @Override
    public ApiResponse<String> logout() {

        return ApiResponse
                .<String>builder()
                .success(true)
                .status(200)
                .message(
                        "Logged out successfully.")
                .timestamp(Instant.now())
                .requestId(
                        UUID.randomUUID()
                                .toString())
                .build();
    }
}