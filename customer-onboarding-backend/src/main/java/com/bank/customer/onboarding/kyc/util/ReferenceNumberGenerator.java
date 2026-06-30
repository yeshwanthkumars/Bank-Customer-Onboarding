package com.bank.customer.onboarding.kyc.util;

import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.concurrent.atomic.AtomicLong;

@Component
public class ReferenceNumberGenerator {

    private final AtomicLong counter =
            new AtomicLong(1);

    public String generateReferenceNumber() {

        String date =
                LocalDate.now()
                        .format(
                                DateTimeFormatter
                                        .ofPattern(
                                                "yyyyMMdd"
                                        )
                        );

        return "YB"
                + date
                + String.format(
                "%04d",
                counter.getAndIncrement()
        );
    }
}