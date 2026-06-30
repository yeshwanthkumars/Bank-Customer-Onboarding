package com.bank.customer.onboarding.document.service;

import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentUploadResponse;
import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.ResponseEntity;

public interface DocumentService {

    ApiResponse<DocumentUploadResponse>
    uploadDocument(
            String referenceNumber,
            DocumentType documentType,
            MultipartFile file
    );

    ApiResponse<List<DocumentResponse>>
    getDocuments(
            String referenceNumber
    );

    ResponseEntity<Resource>
    downloadDocument(
            Long id
    );
}