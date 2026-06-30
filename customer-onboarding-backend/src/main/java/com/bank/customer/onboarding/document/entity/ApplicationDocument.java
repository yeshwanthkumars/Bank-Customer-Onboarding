package com.bank.customer.onboarding.document.entity;

import com.bank.customer.onboarding.auth.entity.CustomerUser;
import com.bank.customer.onboarding.common.entity.BaseEntity;
import com.bank.customer.onboarding.common.enums.DocumentStatus;
import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.common.enums.KycStatus;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "application_document")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ApplicationDocument
        extends BaseEntity {

    @Id
    @GeneratedValue(
            strategy = GenerationType.IDENTITY
    )
    private Long id;

    @ManyToOne(
            fetch = FetchType.LAZY
    )
    @JoinColumn(
            name = "application_id",
            nullable = false
    )
    private CustomerApplication application;

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "document_type"
    )
    private DocumentType documentType;

    @Column(
            name = "file_name"
    )
    private String fileName;

    @Column(
            name = "storage_file_id"
    )
    private String storageFileId;

    @Column(
            name = "file_url"
    )
    private String fileUrl;

    @Column(
            name = "version_no"
    )
    private Integer versionNo;

    @Enumerated(
            EnumType.STRING
    )
    @Column(
            name = "document_status"
    )
    private DocumentStatus documentStatus;

    @Column(
            name = "rejection_reason"
    )
    private String rejectionReason;

    @Column(
            name = "uploaded_by"
    )
    private Long uploadedBy;

    @Column(
            name = "uploaded_at"
    )
    private LocalDateTime uploadedAt;
}
