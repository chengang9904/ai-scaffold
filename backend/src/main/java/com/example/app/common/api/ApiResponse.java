package com.example.app.common.api;

public record ApiResponse<T>(boolean success, String code, String message, T data, String traceId) {
  public static <T> ApiResponse<T> ok(T data, String traceId) {
    return new ApiResponse<>(true, "OK", "success", data, traceId);
  }

  public static <T> ApiResponse<T> fail(String code, String message, String traceId) {
    return new ApiResponse<>(false, code, message, null, traceId);
  }
}
