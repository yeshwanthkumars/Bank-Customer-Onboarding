package com.bank.customer.onboarding.document.controller;

import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentResponse;
import com.bank.customer.onboarding.document.dto.response.DocumentUploadResponse;
import com.bank.customer.onboarding.document.service.DocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping(
        "/api/v1/customer/application"
)
@Tag(name = "Documents", description = "Document upload, listing and download APIs")
@SecurityRequirement(name = "bearerAuth")
public class DocumentController {

    private final DocumentService
            documentService;

    /*
     * Customer + Staff
     */
    @Operation(summary = "Upload document", description = "Uploads a document for an application")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Document uploaded"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Invalid file or request"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Unauthorized")
    })
    @PostMapping(
            value =
                    "/{referenceNumber}/documents",
            consumes =
                    MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @PreAuthorize(
            "hasAnyRole('CUSTOMER','STAFF')"
    )
    public ApiResponse<DocumentUploadResponse>
    uploadDocument(

            @PathVariable
            String referenceNumber,

            @RequestParam
            @Parameter(description = "Document type", required = true)
            DocumentType documentType,

            @RequestParam
            @Parameter(description = "Document file", required = true,
                    example = "<binary file>")
            MultipartFile file
    ) {

        return documentService
                .uploadDocument(
                        referenceNumber,
                        documentType,
                        file
                );
    }

    /*
     * Customer + Staff
     */
    @Operation(summary = "Get application documents", description = "Returns all uploaded documents for an application")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Documents fetched"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Application not found")
    })
    @GetMapping(
            "/{referenceNumber}/documents"
    )
    @PreAuthorize(
            "hasAnyRole('CUSTOMER','STAFF')"
    )
    public ApiResponse<List<DocumentResponse>> getDocuments(

            @PathVariable
            String referenceNumber
    ) {

        return documentService.getDocuments(referenceNumber);
    }

    /*
     * Staff Only
     */
    @Operation(summary = "Download document", description = "Downloads a document by document id")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Document downloaded"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Document not found")
    })
    @GetMapping(
            "/documents/{id}"
    )
    @PreAuthorize(
            "hasRole('STAFF')"
    )
    public ResponseEntity<Resource>
    downloadDocument(

            @PathVariable
            Long id
    ) {

        return documentService
                .downloadDocument(
                        id
                );
    }
}