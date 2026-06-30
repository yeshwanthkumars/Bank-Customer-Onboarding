package com.bank.customer.onboarding.config;

import com.bank.customer.onboarding.security.principal.CustomUserPrincipal;
import org.springframework.data.domain.AuditorAware;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AuditorAwareImpl
        implements AuditorAware<String> {

    @Override
    public Optional<String> getCurrentAuditor() {
        try {
            Authentication authentication = SecurityContextHolder
                    .getContext()
                    .getAuthentication();

            if (authentication == null
                    || !authentication.isAuthenticated()) {
                return Optional.of("SYSTEM");
            }

            Object principal = authentication.getPrincipal();

            if (principal instanceof CustomUserPrincipal) {
                CustomUserPrincipal customPrincipal = (CustomUserPrincipal) principal;
                String username = customPrincipal.getUsername();
                String role = customPrincipal.getRole();

                // Format: ROLE:USERNAME (e.g., CUSTOMER:12345 or STAFF:staff01)
                return Optional.of(role + ":" + username);
            }

            if (principal instanceof String) {
                return Optional.of((String) principal);
            }

            return Optional.of("SYSTEM");
        } catch (Exception e) {
            return Optional.of("SYSTEM");
        }
    }
}