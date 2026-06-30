package com.bank.customer.onboarding.document.service.impl;

import com.bank.customer.onboarding.document.service.FileStorageService;
import com.bank.customer.onboarding.exception.InvalidFileException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

@Service
public class LocalFileStorageService implements FileStorageService {

    @Value("${file.upload.path}")
    private String uploadPath;

    @Override
    public String storeFile(
            String referenceNumber,
            MultipartFile file
    ) {

        try {

            Path rootPath =
                    Paths.get(
                            uploadPath,
                            "YB_Uploads"
                    );

            if (Files.notExists(
                    rootPath
            )) {

                Files.createDirectories(
                        rootPath
                );
            }

            Path referenceFolder =
                    rootPath.resolve(
                            referenceNumber
                    );

            if (Files.notExists(
                    referenceFolder
            )) {

                Files.createDirectories(
                        referenceFolder
                );
            }

            String fileName =
                    file.getOriginalFilename();

            Path destination =
                    referenceFolder
                            .resolve(
                                    fileName
                            );

            Files.copy(
                    file.getInputStream(),
                    destination,
                    StandardCopyOption
                            .REPLACE_EXISTING
            );

            return destination
                    .toString();
        }
        catch (Exception ex) {

            throw new InvalidFileException(
                    "Unable to upload file."
            );
        }
    }
}
