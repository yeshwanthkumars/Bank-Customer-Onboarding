package com.bank.customer.onboarding.document.repository;

import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.document.entity.ApplicationDocument;
import com.bank.customer.onboarding.kyc.entity.CustomerApplication;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ApplicationDocumentRepository
        extends JpaRepository<
        ApplicationDocument,
        Long> {

    Optional<ApplicationDocument>
    findByApplicationAndDocumentType(
            CustomerApplication application,
            DocumentType documentType
    );

    List<ApplicationDocument>
    findByApplication(
            CustomerApplication application
    );
}
