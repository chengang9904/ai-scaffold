package com.example.app.common.error;

import com.example.app.common.api.ApiResponse;
import jakarta.validation.ConstraintViolationException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {
  private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

  @ExceptionHandler(MethodArgumentNotValidException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  public ApiResponse<Void> handleMethodArgumentNotValid(MethodArgumentNotValidException exception) {
    String message =
        exception.getBindingResult().getFieldErrors().stream()
            .findFirst()
            .map(this::formatFieldError)
            .orElse("request validation failed");
    return ApiResponse.fail(ErrorCode.VALIDATION_ERROR.name(), message, traceId());
  }

  @ExceptionHandler(ConstraintViolationException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  public ApiResponse<Void> handleConstraintViolation(ConstraintViolationException exception) {
    return ApiResponse.fail(ErrorCode.VALIDATION_ERROR.name(), exception.getMessage(), traceId());
  }

  @ExceptionHandler(BizException.class)
  @ResponseStatus(HttpStatus.BAD_REQUEST)
  public ApiResponse<Void> handleBizException(BizException exception) {
    return ApiResponse.fail(exception.getCode().name(), exception.getMessage(), traceId());
  }

  @ExceptionHandler(Exception.class)
  @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
  public ApiResponse<Void> handleException(Exception exception) {
    log.error("Unhandled exception traceId={}", traceId(), exception);
    return ApiResponse.fail(ErrorCode.INTERNAL_ERROR.name(), "internal server error", traceId());
  }

  private String formatFieldError(FieldError fieldError) {
    return fieldError.getField() + " " + fieldError.getDefaultMessage();
  }

  private String traceId() {
    return MDC.get("traceId");
  }
}
