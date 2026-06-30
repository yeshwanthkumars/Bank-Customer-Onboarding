package com.bank.customer.onboarding.document.util;

import com.bank.customer.onboarding.common.enums.DocumentType;
import com.bank.customer.onboarding.exception.InvalidFileException;
import org.apache.commons.io.FilenameUtils;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@Component
public class FileValidator {

    public void validate(
            DocumentType documentType,
            MultipartFile file
    ) {

        if (file.isEmpty()) {

            throw new InvalidFileException(
                    "File cannot be empty."
            );
        }

        String extension = FilenameUtils.getExtension(
                        file.getOriginalFilename()
                );

        extension =
                extension.toLowerCase();

        long size =
                file.getSize();

        switch (documentType) {

            case PHOTO -> {

                if (!List.of(
                        "jpg",
                        "jpeg",
                        "png"
                ).contains(
                        extension
                )) {

                    throw new InvalidFileException(
                            "Photo should be jpg/jpeg/png."
                    );
                }

                if (size >
                        2 * 1024 * 1024) {

                    throw new InvalidFileException(
                            "Photo cannot exceed 2 MB."
                    );
                }
            }

            case AADHAAR,
                 PAN -> {

                if (!List.of(
                        "pdf",
                        "jpg",
                        "jpeg",
                        "png"
                ).contains(
                        extension
                )) {

                    throw new InvalidFileException(
                            "Invalid document format."
                    );
                }

                if (size >
                        5 * 1024 * 1024) {

                    throw new InvalidFileException(
                            "Document cannot exceed 5 MB."
                    );
                }
            }
        }
    }
}
