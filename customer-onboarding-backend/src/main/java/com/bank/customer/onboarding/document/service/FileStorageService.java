package com.bank.customer.onboarding.document.service;

import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {

    String storeFile(
            String referenceNumber,
            MultipartFile file
    );
}
