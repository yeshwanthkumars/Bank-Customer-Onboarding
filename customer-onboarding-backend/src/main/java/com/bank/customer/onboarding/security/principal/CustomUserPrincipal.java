package com.bank.customer.onboarding.security.principal;

import lombok.Builder;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.security.Principal;
import java.util.Collection;
import java.util.List;

@Getter
@Builder
public class CustomUserPrincipal
        implements Principal {

    private String username;

    private String role;

    @Override
    public String getName() {
        return username;
    }

    public Collection<? extends GrantedAuthority> getAuthorities() {

        return List.of(
                new SimpleGrantedAuthority(
                        role
                )
        );
    }
}