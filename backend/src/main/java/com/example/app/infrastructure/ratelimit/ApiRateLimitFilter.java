package com.example.app.infrastructure.ratelimit;

import com.example.app.common.api.ApiResponse;
import com.example.app.common.error.ErrorCode;
import com.example.app.common.trace.TraceIdFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.resilience4j.ratelimiter.RateLimiter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.slf4j.MDC;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class ApiRateLimitFilter extends OncePerRequestFilter {
  private final RateLimiter defaultApiRateLimiter;
  private final ObjectMapper objectMapper;

  public ApiRateLimitFilter(RateLimiter defaultApiRateLimiter, ObjectMapper objectMapper) {
    this.defaultApiRateLimiter = defaultApiRateLimiter;
    this.objectMapper = objectMapper;
  }

  @Override
  protected boolean shouldNotFilter(HttpServletRequest request) {
    return !request.getRequestURI().startsWith("/api/") || "OPTIONS".equals(request.getMethod());
  }

  @Override
  protected void doFilterInternal(
      HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
      throws ServletException, IOException {
    if (defaultApiRateLimiter.acquirePermission()) {
      filterChain.doFilter(request, response);
      return;
    }

    response.setStatus(HttpStatus.TOO_MANY_REQUESTS.value());
    response.setContentType(MediaType.APPLICATION_JSON_VALUE);
    response.setCharacterEncoding("UTF-8");
    objectMapper.writeValue(
        response.getWriter(),
        ApiResponse.fail(
            ErrorCode.RATE_LIMITED.name(), "too many requests", MDC.get(TraceIdFilter.TRACE_ID)));
  }
}
