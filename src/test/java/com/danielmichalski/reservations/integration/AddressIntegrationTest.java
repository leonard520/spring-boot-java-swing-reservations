package com.danielmichalski.reservations.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * Integration tests for /api/addresses — full Spring context with H2 + Liquibase test data.
 * Covers: GET list, POST create, POST validation (400), DELETE, DELETE not-found (404).
 */
@SpringBootTest(classes = WebIntegrationTestConfig.class)
@AutoConfigureMockMvc
@Transactional
class AddressIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAll_returnsSeededAddresses() throws Exception {
        mockMvc.perform(get("/api/addresses"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[0].id", notNullValue()))
                .andExpect(jsonPath("$[0].street", notNullValue()))
                .andExpect(jsonPath("$[0].city", notNullValue()));
    }

    @Test
    void createAndRetrieve_fullCrudLifecycle() throws Exception {
        // CREATE
        Map<String, String> request = Map.of(
                "street", "Integration Test St",
                "houseNumber", "42",
                "flatNumber", "7B",
                "city", "TestCity",
                "postalCode", "99-999"
        );

        MvcResult createResult = mockMvc.perform(post("/api/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.street").value("Integration Test St"))
                .andExpect(jsonPath("$.houseNumber").value("42"))
                .andExpect(jsonPath("$.flatNumber").value("7B"))
                .andExpect(jsonPath("$.city").value("TestCity"))
                .andExpect(jsonPath("$.postalCode").value("99-999"))
                .andReturn();

        // Verify it appears in the list
        mockMvc.perform(get("/api/addresses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.street == 'Integration Test St')]", hasSize(1)));

        // Extract id for delete
        String responseBody = createResult.getResponse().getContentAsString();
        Long createdId = objectMapper.readTree(responseBody).get("id").asLong();

        // DELETE
        mockMvc.perform(delete("/api/addresses/" + createdId))
                .andExpect(status().isOk());

        // Verify it's gone from the list
        mockMvc.perform(get("/api/addresses"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.street == 'Integration Test St')]", hasSize(0)));
    }

    @Test
    void create_withMissingFields_returns400() throws Exception {
        // All fields blank
        Map<String, String> request = Map.of(
                "street", "",
                "houseNumber", "",
                "flatNumber", "",
                "city", "",
                "postalCode", ""
        );

        mockMvc.perform(post("/api/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.error").value("Validation Failed"))
                .andExpect(jsonPath("$.errors", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void create_withEmptyBody_returns400() throws Exception {
        mockMvc.perform(post("/api/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasSize(greaterThanOrEqualTo(1))));
    }

    @Test
    void delete_nonExistent_returns404() throws Exception {
        mockMvc.perform(delete("/api/addresses/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.error").value("Not Found"));
    }
}
