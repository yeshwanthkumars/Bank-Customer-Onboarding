package com.bank.customer.onboarding.security.filter;

import com.bank.customer.onboarding.security.service.JwtService;
import com.bank.customer.onboarding.security.principal.CustomUserPrincipal;
import com.bank.customer.onboarding.security.util.SecurityConstants;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    )
            throws ServletException,
            IOException {

        String header =
                request.getHeader(
                        SecurityConstants.AUTH_HEADER
                );

        if (header == null
                || !header.startsWith(
                SecurityConstants.TOKEN_PREFIX)) {

            filterChain.doFilter(
                    request,
                    response
            );
            return;
        }

        String token =
                header.substring(7);

        if (!jwtService.isTokenValid(
                token)) {

            filterChain.doFilter(
                    request,
                    response
            );

            return;
        }

        String username =
                jwtService.extractUsername(
                        token
                );

        String role =
                jwtService.extractRole(
                        token
                );

        CustomUserPrincipal principal =
                CustomUserPrincipal
                        .builder()
                        .username(username)
                        .role(role)
                        .build();

        UsernamePasswordAuthenticationToken
                authentication =
                new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        principal
                                .getAuthorities()
                );

        SecurityContextHolder
                .getContext()
                .setAuthentication(
                        authentication
                );

        filterChain.doFilter(
                request,
                response
        );
    }
}
