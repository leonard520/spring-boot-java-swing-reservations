package com.danielmichalski.reservations.web.address;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.address.entity.AddressEntity;
import com.danielmichalski.reservations.domain.address.repository.AddressRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AddressControllerTest {

    @Mock
    private AddressRepository addressRepository;

    @InjectMocks
    private AddressController controller;

    private AddressEntity sampleEntity;

    @BeforeEach
    void setUp() {
        sampleEntity = new AddressEntity("Main St", "10", "5A", "Warsaw", "00-001");
        // Set id via reflection since BaseEntity has no setter
        try {
            var idField = sampleEntity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(sampleEntity, 1L);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @Test
    void getAll_returnsAllAddresses() {
        when(addressRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<AddressResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).street()).isEqualTo("Main St");
        assertThat(result.get(0).city()).isEqualTo("Warsaw");
    }

    @Test
    void getAll_returnsEmptyListWhenNoAddresses() {
        when(addressRepository.findAll()).thenReturn(List.of());

        List<AddressResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsAddress() {
        when(addressRepository.findById(1L)).thenReturn(Optional.of(sampleEntity));

        AddressResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.street()).isEqualTo("Main St");
        assertThat(result.houseNumber()).isEqualTo("10");
        assertThat(result.flatNumber()).isEqualTo("5A");
        assertThat(result.city()).isEqualTo("Warsaw");
        assertThat(result.postalCode()).isEqualTo("00-001");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(addressRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new AddressRequest("Oak Ave", "20", "3B", "Krakow", "30-002");
        var savedEntity = new AddressEntity("Oak Ave", "20", "3B", "Krakow", "30-002");
        try {
            var idField = savedEntity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(savedEntity, 2L);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        when(addressRepository.save(any(AddressEntity.class))).thenReturn(savedEntity);

        AddressResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.street()).isEqualTo("Oak Ave");
        assertThat(result.city()).isEqualTo("Krakow");
        verify(addressRepository).save(any(AddressEntity.class));
    }

    @Test
    void delete_deletesWhenExists() {
        when(addressRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(addressRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(addressRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(addressRepository, never()).deleteById(any());
    }
}
