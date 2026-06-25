package com.example.app.infrastructure.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;

import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.ratelimiter.RateLimiterConfig;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockFilterChain;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

class ApiRateLimitFilterTest {
  @Test
  void returnsTooManyRequestsWhenApiLimitIsExceeded() throws Exception {
    ApiRateLimitFilter filter = new ApiRateLimitFilter(singlePermitLimiter(), new ObjectMapper());

    MockHttpServletResponse firstResponse = new MockHttpServletResponse();
    filter.doFilter(apiRequest(), firstResponse, new MockFilterChain());

    MockHttpServletResponse secondResponse = new MockHttpServletResponse();
    filter.doFilter(apiRequest(), secondResponse, new MockFilterChain());

    assertThat(firstResponse.getStatus()).isEqualTo(200);
    assertThat(secondResponse.getStatus()).isEqualTo(429);
    assertThat(secondResponse.getContentAsString()).contains("\"code\":\"RATE_LIMITED\"");
  }

  @Test
  void skipsNonApiRequests() throws Exception {
    ApiRateLimitFilter filter = new ApiRateLimitFilter(singlePermitLimiter(), new ObjectMapper());
    MockHttpServletResponse response = new MockHttpServletResponse();

    filter.doFilter(
        new MockHttpServletRequest("GET", "/actuator/health"), response, new MockFilterChain());

    assertThat(response.getStatus()).isEqualTo(200);
  }

  private RateLimiter singlePermitLimiter() {
    return RateLimiter.of(
        "test",
        RateLimiterConfig.custom()
            .limitForPeriod(1)
            .limitRefreshPeriod(Duration.ofHours(1))
            .timeoutDuration(Duration.ZERO)
            .build());
  }

  private MockHttpServletRequest apiRequest() {
    return new MockHttpServletRequest("GET", "/api/ping");
  }
}
