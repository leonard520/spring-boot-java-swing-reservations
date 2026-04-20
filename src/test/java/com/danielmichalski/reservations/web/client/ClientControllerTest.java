package com.danielmichalski.reservations.web.client;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;
import com.danielmichalski.reservations.domain.address.repository.AddressRepository;
import com.danielmichalski.reservations.domain.client.entity.ClientEntity;
import com.danielmichalski.reservations.domain.client.repository.ClientRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ClientControllerTest {

    @Mock
    private ClientRepository clientRepository;

    @Mock
    private AddressRepository addressRepository;

    private ClientController controller;

    private AddressEntity sampleAddress;
    private ClientEntity sampleClient;

    @BeforeEach
    void setUp() {
        controller = new ClientController(clientRepository, addressRepository);

        sampleAddress = new AddressEntity("Main St", "10", "5A", "Warsaw", "00-001");
        setId(sampleAddress, 1L);

        sampleClient = new ClientEntity(sampleAddress, "John", "Doe", "12345678901", "555-1234", "john@example.com");
        setId(sampleClient, 1L);
    }

    private void setId(Object entity, Long id) {
        try {
            var idField = entity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(entity, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    void getAll_returnsAllClients() {
        when(clientRepository.findAll()).thenReturn(List.of(sampleClient));

        List<ClientResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).name()).isEqualTo("John");
        assertThat(result.get(0).surname()).isEqualTo("Doe");
        assertThat(result.get(0).address().id()).isEqualTo(1L);
    }

    @Test
    void getAll_returnsEmptyListWhenNoClients() {
        when(clientRepository.findAll()).thenReturn(List.of());

        List<ClientResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsClient() {
        when(clientRepository.findById(1L)).thenReturn(Optional.of(sampleClient));

        ClientResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.name()).isEqualTo("John");
        assertThat(result.surname()).isEqualTo("Doe");
        assertThat(result.pesel()).isEqualTo("12345678901");
        assertThat(result.phoneNumber()).isEqualTo("555-1234");
        assertThat(result.email()).isEqualTo("john@example.com");
        assertThat(result.address().id()).isEqualTo(1L);
        assertThat(result.address().city()).isEqualTo("Warsaw");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(clientRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new ClientRequest("Jane", "Smith", "98765432109", "555-5678", "jane@example.com", 1L);
        var savedClient = new ClientEntity(sampleAddress, "Jane", "Smith", "98765432109", "555-5678", "jane@example.com");
        setId(savedClient, 2L);

        when(addressRepository.findById(1L)).thenReturn(Optional.of(sampleAddress));
        when(clientRepository.save(any(ClientEntity.class))).thenReturn(savedClient);

        ClientResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.name()).isEqualTo("Jane");
        assertThat(result.surname()).isEqualTo("Smith");
        assertThat(result.address().id()).isEqualTo(1L);
        verify(clientRepository).save(any(ClientEntity.class));
    }

    @Test
    void create_throwsWhenAddressNotFound() {
        var request = new ClientRequest("Jane", "Smith", "98765432109", "555-5678", "jane@example.com", 99L);

        when(addressRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(clientRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenExists() {
        when(clientRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(clientRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(clientRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(clientRepository, never()).deleteById(any());
    }
}
