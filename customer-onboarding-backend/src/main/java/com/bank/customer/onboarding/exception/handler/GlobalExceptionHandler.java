package com.bank.customer.onboarding.exception.handler;


import com.bank.customer.onboarding.common.response.ApiResponse;
import com.bank.customer.onboarding.common.util.ErrorDetail;
import com.bank.customer.onboarding.exception.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(InvalidOtpException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ApiResponse<Void> handleInvalidOtp(InvalidOtpException ex) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(HttpStatus.UNAUTHORIZED.value())
                .message("Invalid OTP provided.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "otp",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            MethodArgumentNotValidException.class
    )
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ApiResponse<Void> handleValidation(
            MethodArgumentNotValidException ex) {

        List<ErrorDetail> errors =
                ex.getBindingResult()
                        .getFieldErrors()
                        .stream()
                        .map(error ->
                                new ErrorDetail(
                                        error.getField(),
                                        error.getDefaultMessage()
                                ))
                        .toList();

        return ApiResponse.<Void>builder()
                .success(false)
                .status(HttpStatus.BAD_REQUEST.value())
                .message("Validation Failed.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .errors(errors)
                .build();
    }

    @ExceptionHandler(InvalidCredentialsException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ApiResponse<Void>
    handleInvalidCredentials(
            InvalidCredentialsException ex) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(
                        HttpStatus.UNAUTHORIZED.value()
                )
                .message(
                        "Invalid Login Id or Password."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "credentials",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }
    @ExceptionHandler(InactiveStaffException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ApiResponse<Void> handleInactiveStaff(InactiveStaffException ex) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(
                        HttpStatus.FORBIDDEN.value()
                )
                .message(
                        "Staff account is inactive."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "active",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            InvalidAadhaarOtpException.class
    )
    @ResponseStatus(
            HttpStatus.UNAUTHORIZED
    )
    public ApiResponse<Void>
    handleInvalidAadhaarOtp(
            InvalidAadhaarOtpException ex
    ) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(401)
                .message(
                        "Invalid Aadhaar OTP."
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "otp",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            AadhaarAlreadyVerifiedException.class
    )
    @ResponseStatus(
            HttpStatus.CONFLICT
    )
    public ApiResponse<Void>
    handleAadhaarAlreadyVerified(
            AadhaarAlreadyVerifiedException ex
    ) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(409)
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "aadhaar",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            AadhaarNotVerifiedException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleAadhaarNotVerified(
            AadhaarNotVerifiedException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .BAD_REQUEST
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "aadhaarNumber",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            ApplicationAlreadyExistsException.class
    )
    @ResponseStatus(
            HttpStatus.CONFLICT
    )
    public ApiResponse<Void>
    handleApplicationAlreadyExists(
            ApplicationAlreadyExistsException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .CONFLICT
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "application",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            CustomerNotFoundException.class
    )
    @ResponseStatus(
            HttpStatus.NOT_FOUND
    )
    public ApiResponse<Void>
    handleCustomerNotFound(
            CustomerNotFoundException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .NOT_FOUND
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "customer",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(CustomerApplicationNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ApiResponse<Void>
    handleApplicationNotFound(
            CustomerApplicationNotFoundException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(404)
                .message(ex.getMessage())
                .timestamp(Instant.now())
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "referenceNumber",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            InvalidApplicationStatusException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleInvalidStatus(
            InvalidApplicationStatusException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(400)
                .message(ex.getMessage())
                .timestamp(Instant.now())
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "kycStatus",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            InvalidAgeException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleInvalidAge(
            InvalidAgeException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(400)
                .message(ex.getMessage())
                .timestamp(Instant.now())
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "dob",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            AddressAlreadyExistsException.class
    )
    @ResponseStatus(
            HttpStatus.CONFLICT
    )
    public ApiResponse<Void>
    handleAddressExists(
            AddressAlreadyExistsException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(409)
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "address",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            CommunicationAddressRequiredException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleCommunicationRequired(
            CommunicationAddressRequiredException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(400)
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "communicationAddress",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            InvalidFileException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleInvalidFile(
            InvalidFileException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .BAD_REQUEST
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "file",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }
    @ExceptionHandler(
            DocumentAlreadyExistsException.class
    )
    @ResponseStatus(
            HttpStatus.CONFLICT
    )
    public ApiResponse<Void>
    handleDocumentExists(
            DocumentAlreadyExistsException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .CONFLICT
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "documentType",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            UnsupportedDocumentTypeException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleUnsupportedDocument(
            UnsupportedDocumentTypeException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .BAD_REQUEST
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "documentType",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            DocumentNotFoundException.class
    )
    @ResponseStatus(
            HttpStatus.NOT_FOUND
    )
    public ApiResponse<Void>
    handleDocumentNotFound(
            DocumentNotFoundException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        HttpStatus
                                .NOT_FOUND
                                .value()
                )
                .message(
                        ex.getMessage()
                )
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "document",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    private ApiResponse<Void>
    buildErrorResponse(
            String field,
            String message,
            HttpStatus status
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(
                        status.value()
                )
                .message(message)
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        field,
                                        message
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            CustomerDetailsNotCompletedException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleCustomerDetails(
            CustomerDetailsNotCompletedException ex
    ) {

        return buildErrorResponse(
                "customerDetails",
                ex.getMessage(),
                HttpStatus.BAD_REQUEST
        );
    }

    @ExceptionHandler(
            AddressNotCompletedException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleAddress(
            AddressNotCompletedException ex
    ) {

        return buildErrorResponse(
                "address",
                ex.getMessage(),
                HttpStatus.BAD_REQUEST
        );
    }

    @ExceptionHandler(
            MandatoryDocumentsMissingException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleDocuments(
            MandatoryDocumentsMissingException ex
    ) {

        return buildErrorResponse(
                "documents",
                ex.getMessage(),
                HttpStatus.BAD_REQUEST
        );
    }

    @ExceptionHandler(
            RejectedDocumentExistsException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleRejectedDocuments(
            RejectedDocumentExistsException ex
    ) {

        return buildErrorResponse(
                "documents",
                ex.getMessage(),
                HttpStatus.BAD_REQUEST
        );
    }

    @ExceptionHandler(
            ApplicationNotUnderReviewException.class
    )
    @ResponseStatus(
            HttpStatus.BAD_REQUEST
    )
    public ApiResponse<Void>
    handleApplicationNotUnderReview(
            ApplicationNotUnderReviewException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(400)
                .message(ex.getMessage())
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "referenceNumber",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }

    @ExceptionHandler(
            CustomerAlreadyCreatedException.class
    )
    @ResponseStatus(
            HttpStatus.CONFLICT
    )
    public ApiResponse<Void>
    handleCustomerAlreadyCreated(
            CustomerAlreadyCreatedException ex
    ) {

        return ApiResponse
                .<Void>builder()
                .success(false)
                .status(409)
                .message(ex.getMessage())
                .timestamp(
                        Instant.now()
                )
                .requestId(
                        UUID.randomUUID()
                                .toString()
                )
                .errors(
                        List.of(
                                new ErrorDetail(
                                        "customer",
                                        ex.getMessage()
                                )
                        )
                )
                .build();
    }



    //Generic Fallback error
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ApiResponse<Void>
    handleException(
            Exception ex) {

        return ApiResponse.<Void>builder()
                .success(false)
                .status(HttpStatus.INTERNAL_SERVER_ERROR.value())
                .message("Something went wrong.")
                .timestamp(Instant.now())
                .requestId(UUID.randomUUID().toString())
                .build();
    }



}
