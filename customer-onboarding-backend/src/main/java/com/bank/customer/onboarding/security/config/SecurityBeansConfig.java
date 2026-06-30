package com.bank.customer.onboarding.security.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.core.userdetails.UserDetailsService;

@Configuration
public class SecurityBeansConfig {

    @Bean
    public UserDetailsService userDetailsService() {

        return username -> {
            throw new UnsupportedOperationException(
                    "JWT Authentication in use."
            );
        };
    }
}