package com.bank.customer.onboarding.security.service;

import com.bank.customer.onboarding.auth.entity.StaffUser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String SECRET;

    @Value("${jwt.expiration}")
    private long expiration;

    public String generateToken(
            Long customerUserId,
            String mobileNumber
    ) {

        return Jwts.builder()
                .subject(mobileNumber)
                .claim(
                        "customerUserId",
                        customerUserId
                )
                .claim(
                        "customerNumber",
                        mobileNumber
                )
                .claim(
                        "role",
                        "ROLE_CUSTOMER"
                )
                .issuedAt(new Date())
                .expiration(
                        new Date(
                                System.currentTimeMillis()
                                        + expiration
                        )
                )
                .signWith(
                        Keys.hmacShaKeyFor(
                                SECRET.getBytes()
                        ),
                        Jwts.SIG.HS256
                )
                .compact();
    }

    public String generateStaffToken(
            StaffUser staff
    ) {

        return Jwts.builder()
                .subject(
                        staff.getLoginId()
                )
                .claim(
                        "staffId",
                        staff.getStaffId()
                )
                .claim(
                        "firstName",
                        staff.getFirstName()
                )
                .claim(
                        "lastName",
                        staff.getLastName()
                )
                .claim(
                        "role",
                        "ROLE_STAFF"
                )
                .issuedAt(
                        new Date()
                )
                .expiration(
                        new Date(
                                System.currentTimeMillis()
                                        + expiration
                        )
                )
                .signWith(
                        Keys.hmacShaKeyFor(
                                SECRET.getBytes(
                                        StandardCharsets.UTF_8
                                )
                        ),
                        Jwts.SIG.HS256
                )
                .compact();
    }
    public String extractUsername(
            String token
    ) {

        return Jwts.parser()
                .verifyWith(
                        Keys.hmacShaKeyFor(
                                SECRET.getBytes(
                                        StandardCharsets.UTF_8
                                )
                        )
                )
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .getSubject();
    }

    public String extractRole(
            String token
    ) {

        return Jwts.parser()
                .verifyWith(
                        Keys.hmacShaKeyFor(
                                SECRET.getBytes(
                                        StandardCharsets.UTF_8
                                )
                        )
                )
                .build()
                .parseSignedClaims(token)
                .getPayload()
                .get(
                        "role",
                        String.class
                );
    }

    public boolean isTokenValid(
            String token
    ) {

        try {

            Jwts.parser()
                    .verifyWith(
                            Keys.hmacShaKeyFor(
                                    SECRET.getBytes(
                                            StandardCharsets.UTF_8
                                    )
                            )
                    )
                    .build()
                    .parseSignedClaims(token);

            return true;
        }
        catch (Exception ex) {

            return false;
        }
    }
}
