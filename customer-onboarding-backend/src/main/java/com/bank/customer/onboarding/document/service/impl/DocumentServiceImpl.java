package com.bank.customer.onboarding.document.service.impl;

import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentUploadResponse;
import com.bank.customer.onboarding.document.entity.ApplicationDocument;
import com.bank.customer.onboarding.document.repository.ApplicationDocumentRepository;
import com.bank.customer.onboarding.document.service.DocumentService;
import com.bank.customer.onboarding.document.service.FileStorageService;
import com.bank.customer.onboarding.document.util.FileValidator;
import com.bank.customer.onboarding.exception.CustomerApplicationNotFoundException;
import com.bank.customer.onboarding.exception.DocumentAlreadyExistsException;
import com.bank.customer.onboarding.exception.DocumentNotFoundException;
import com.bank.customer.onboarding.exception.InvalidApplicationStatusException;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import com.bank.customer.onboarding.kyc.repository.CustomerApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentServiceImpl
        implements DocumentService {

    private final CustomerApplicationRepository
            applicationRepository;

    private final ApplicationDocumentRepository
            documentRepository;

    private final FileStorageService
            fileStorageService;

    private final FileValidator
            fileValidator;

    // =========================================================
    // Upload Document
    // =========================================================

    @Override
    public ApiResponse<DocumentUploadResponse>
    uploadDocument(
            String referenceNumber,
            DocumentType documentType,
            MultipartFile file
    ) {

        CustomerApplication application =
                applicationRepository
                        .findByReferenceNumber(
                                referenceNumber
                        )
                        .orElseThrow(
                                () ->
                                        new CustomerApplicationNotFoundException(
                                                "Application not found."
                                        )
                        );

        if (application.getKycStatus()
                != KycStatus.DRAFT) {

            throw new InvalidApplicationStatusException(
                    "Documents can be uploaded only for DRAFT applications."
            );
        }

        fileValidator.validate(
                documentType,
                file
        );

        Optional<ApplicationDocument>
                existingDocument =
                documentRepository
                        .findByApplicationAndDocumentType(
                                application,
                                documentType
                        );

        int version = 1;

        if (existingDocument.isPresent()) {

            ApplicationDocument document =
                    existingDocument.get();

            // Allow re-uploading documents in REJECTED or UPLOADED status
            // (supports resubmit workflow where customer updates rejected/previously uploaded docs)
            if (document.getDocumentStatus() == DocumentStatus.REJECTED ||
                    document.getDocumentStatus() == DocumentStatus.UPLOADED) {

                version =
                        document.getVersionNo()
                                + 1;

                documentRepository.delete(
                        document
                );
            }
            else {
                throw new DocumentAlreadyExistsException(
                        documentType
                                + " document already uploaded."
                );
            }
        }

        String fileUrl =
                fileStorageService
                        .storeFile(
                                referenceNumber,
                                file
                        );

        ApplicationDocument document =
                ApplicationDocument
                        .builder()
                        .application(
                                application
                        )
                        .documentType(
                                documentType
                        )
                        .fileName(
                                file.getOriginalFilename()
                        )
                        .storageFileId(
                                UUID.randomUUID()
                                        .toString()
                        )
                        .fileUrl(
                                fileUrl
                        )
                        .versionNo(
                                version
                        )
                        .documentStatus(
                                DocumentStatus.UPLOADED
                        )
                        .uploadedBy(
                                application
                                        .getCustomerUser()
                                        .getCustomerUserId()
                        )
                        .uploadedAt(
                                LocalDateTime.now()
                        )
                        .build();

        document =
                documentRepository
                        .save(
                                document
                        );

        DocumentUploadResponse data =
                new DocumentUploadResponse(
                        referenceNumber,
                        document.getDocumentType(),
                        document.getFileName(),
                        document.getFileUrl(),
                        document.getVersionNo(),
                        document.getDocumentStatus()
                );

        return ApiResponse
                .<DocumentUploadResponse>builder()
                .success(true)
                .status(200)
                .message(
                        "Document uploaded successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(
                        data
                )
                .build();
    }

    // =========================================================
    // Get Documents By Reference Number
    // =========================================================

    @Override
    public ApiResponse<List<DocumentResponse>>
    getDocuments(
            String referenceNumber
    ) {

        CustomerApplication application =
                applicationRepository
                        .findByReferenceNumber(
                                referenceNumber
                        )
                        .orElseThrow(
                                () ->
                                        new CustomerApplicationNotFoundException(
                                                "Application not found."
                                        )
                        );

        List<DocumentResponse>
                documents =
                documentRepository
                        .findByApplication(
                                application
                        )
                        .stream()
                        .map(
                                document ->
                                        new DocumentResponse(
                                                document.getId(),
                                                referenceNumber,
                                                document.getDocumentType(),
                                                document.getFileName(),
                                                document.getVersionNo(),
                                                document.getDocumentStatus(),
                                                document.getRejectionReason()
                                        )
                        )
                        .toList();

        return ApiResponse
                .<List<DocumentResponse>>
                        builder()
                .success(true)
                .status(200)
                .message(
                        "Documents fetched successfully."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .data(
                        documents
                )
                .build();
    }

    // =========================================================
    // Download Document By Id
    // =========================================================

    @Override
    public ResponseEntity<Resource>
    downloadDocument(
            Long id
    ) {

        ApplicationDocument document =
                documentRepository
                        .findById(
                                id
                        )
                        .orElseThrow(
                                () ->
                                        new DocumentNotFoundException(
                                                "Document not found."
                                        )
                        );

        try {

            Path path =
                    Paths.get(
                            document.getFileUrl()
                    );

            UrlResource resource =
                    new UrlResource(
                            path.toUri()
                    );

            if (!resource.exists()
                    || !resource.isReadable()) {

                throw new DocumentNotFoundException(
                        "Document file not found."
                );
            }

            return ResponseEntity
                    .ok()
                    .header(
                            HttpHeaders
                                    .CONTENT_DISPOSITION,
                            "attachment; filename=\""
                                    + document.getFileName()
                                    + "\""
                    )
                    .contentType(
                            MediaType
                                    .APPLICATION_OCTET_STREAM
                    )
                    .body(
                            resource
                    );
        }
        catch (MalformedURLException ex) {

            throw new DocumentNotFoundException(
                    "Unable to download document."
            );
        }
    }
}