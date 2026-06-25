package com.example.app.module.healthcheck;

import com.example.app.common.api.ApiResponse;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.MDC;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class HealthcheckController {
  @GetMapping("/ping")
  public ApiResponse<Map<String, Object>> ping() {
    Map<String, Object> data = new LinkedHashMap<>();
    data.put("status", "UP");
    data.put("timestamp", OffsetDateTime.now().toString());

    return ApiResponse.ok(data, MDC.get("traceId"));
  }
}
