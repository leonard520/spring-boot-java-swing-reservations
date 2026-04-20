package com.danielmichalski.reservations.integration;

import com.fasterxml.jackson.databind.JsonNode;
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
 * Integration tests for /api/clients — tests FK resolution with addresses,
 * validation rules (PESEL length), and full CRUD lifecycle.
 */
@SpringBootTest(classes = WebIntegrationTestConfig.class)
@AutoConfigureMockMvc
@Transactional
class ClientIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void getAll_returnsSeededClients() throws Exception {
        mockMvc.perform(get("/api/clients"))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(1))))
                .andExpect(jsonPath("$[0].id", notNullValue()))
                .andExpect(jsonPath("$[0].name", notNullValue()))
                .andExpect(jsonPath("$[0].address", notNullValue()))
                .andExpect(jsonPath("$[0].address.id", notNullValue()));
    }

    @Test
    void createClientWithAddress_fullLifecycle() throws Exception {
        // First create an address to reference
        Long addressId = createAddress();

        // CREATE client referencing the address
        Map<String, Object> clientRequest = Map.of(
                "name", "IntegrationTest",
                "surname", "Client",
                "pesel", "12345678901",
                "phoneNumber", "555-0001",
                "email", "test@example.com",
                "addressId", addressId
        );

        MvcResult createResult = mockMvc.perform(post("/api/clients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clientRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.name").value("IntegrationTest"))
                .andExpect(jsonPath("$.surname").value("Client"))
                .andExpect(jsonPath("$.pesel").value("12345678901"))
                .andExpect(jsonPath("$.address.id").value(addressId))
                .andExpect(jsonPath("$.address.city", notNullValue()))
                .andReturn();

        // Verify in list
        mockMvc.perform(get("/api/clients"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name == 'IntegrationTest')]", hasSize(1)));

        // DELETE
        Long clientId = objectMapper.readTree(createResult.getResponse().getContentAsString()).get("id").asLong();
        mockMvc.perform(delete("/api/clients/" + clientId))
                .andExpect(status().isOk());

        // Verify gone
        mockMvc.perform(get("/api/clients"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.name == 'IntegrationTest')]", hasSize(0)));
    }

    @Test
    void createClient_invalidPesel_returns400() throws Exception {
        Long addressId = getFirstAddressId();

        // PESEL too short
        Map<String, Object> request = Map.of(
                "name", "Test",
                "surname", "User",
                "pesel", "123",
                "phoneNumber", "555-0001",
                "email", "test@example.com",
                "addressId", addressId
        );

        mockMvc.perform(post("/api/clients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[?(@.field == 'pesel')]", hasSize(1)));
    }

    @Test
    void createClient_missingRequiredFields_returns400() throws Exception {
        mockMvc.perform(post("/api/clients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasSize(greaterThanOrEqualTo(5))));
    }

    @Test
    void createClient_nonExistentAddress_returns404() throws Exception {
        Map<String, Object> request = Map.of(
                "name", "Test",
                "surname", "User",
                "pesel", "12345678901",
                "phoneNumber", "555-0001",
                "email", "test@example.com",
                "addressId", 999999L
        );

        mockMvc.perform(post("/api/clients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteClient_nonExistent_returns404() throws Exception {
        mockMvc.perform(delete("/api/clients/999999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    private Long createAddress() throws Exception {
        Map<String, String> addressReq = Map.of(
                "street", "Client Test St",
                "houseNumber", "1",
                "flatNumber", "1A",
                "city", "TestTown",
                "postalCode", "11-111"
        );
        MvcResult result = mockMvc.perform(post("/api/addresses")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(addressReq)))
                .andExpect(status().isCreated())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();
    }

    private Long getFirstAddressId() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/addresses"))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode addresses = objectMapper.readTree(result.getResponse().getContentAsString());
        return addresses.get(0).get("id").asLong();
    }
}
