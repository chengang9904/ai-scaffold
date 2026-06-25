package com.example.app.module.healthcheck;

import static org.hamcrest.Matchers.emptyOrNullString;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.example.app.common.error.GlobalExceptionHandler;
import com.example.app.common.trace.TraceIdFilter;
import com.example.app.config.RateLimitConfig;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(HealthcheckController.class)
@Import({GlobalExceptionHandler.class, TraceIdFilter.class, RateLimitConfig.class})
class HealthcheckControllerTest {
  @Autowired private MockMvc mockMvc;

  @Test
  void pingReturnsApiEnvelopeAndRequestId() throws Exception {
    mockMvc
        .perform(get("/api/ping").header("X-Request-Id", "test-trace-id"))
        .andExpect(status().isOk())
        .andExpect(header().string("X-Request-Id", "test-trace-id"))
        .andExpect(jsonPath("$.success").value(true))
        .andExpect(jsonPath("$.code").value("OK"))
        .andExpect(jsonPath("$.data.status").value("UP"))
        .andExpect(jsonPath("$.traceId").value(not(is(emptyOrNullString()))));
  }
}
