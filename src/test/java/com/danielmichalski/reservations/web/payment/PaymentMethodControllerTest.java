package com.danielmichalski.reservations.web.payment;

import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;
import com.danielmichalski.reservations.domain.payment.repository.PaymentMethodRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentMethodControllerTest {

    @Mock
    private PaymentMethodRepository paymentMethodRepository;

    @InjectMocks
    private PaymentMethodController controller;

    private PaymentMethodEntity sampleEntity;

    @BeforeEach
    void setUp() {
        sampleEntity = new PaymentMethodEntity("Credit Card");
        setId(sampleEntity, 1L);
    }

    @Test
    void getAll_returnsAllPaymentMethods() {
        when(paymentMethodRepository.findAll()).thenReturn(List.of(sampleEntity));

        List<PaymentMethodResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).name()).isEqualTo("Credit Card");
    }

    @Test
    void getAll_returnsEmptyList() {
        when(paymentMethodRepository.findAll()).thenReturn(List.of());

        List<PaymentMethodResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsPaymentMethod() {
        when(paymentMethodRepository.findById(1L)).thenReturn(Optional.of(sampleEntity));

        PaymentMethodResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.name()).isEqualTo("Credit Card");
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(paymentMethodRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new PaymentMethodRequest("Bank Transfer");
        var savedEntity = new PaymentMethodEntity("Bank Transfer");
        setId(savedEntity, 2L);

        when(paymentMethodRepository.save(any(PaymentMethodEntity.class))).thenReturn(savedEntity);

        PaymentMethodResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.name()).isEqualTo("Bank Transfer");
        verify(paymentMethodRepository).save(any(PaymentMethodEntity.class));
    }

    @Test
    void delete_deletesWhenExists() {
        when(paymentMethodRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(paymentMethodRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(paymentMethodRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");

        verify(paymentMethodRepository, never()).deleteById(any());
    }

    private static void setId(Object entity, Long id) {
        try {
            var idField = entity.getClass().getSuperclass().getDeclaredField("id");
            idField.setAccessible(true);
            idField.set(entity, id);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }
}
