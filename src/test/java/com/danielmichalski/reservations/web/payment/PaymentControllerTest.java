package com.danielmichalski.reservations.web.payment;

import java.time.LocalDate;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.EntityNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.payment.entity.PaymentEntity;
import com.danielmichalski.reservations.domain.payment.entity.PaymentMethodEntity;
import com.danielmichalski.reservations.domain.payment.repository.PaymentMethodRepository;
import com.danielmichalski.reservations.domain.payment.repository.PaymentRepository;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PaymentControllerTest {

    @Mock
    private PaymentRepository paymentRepository;

    @Mock
    private PaymentMethodRepository paymentMethodRepository;

    private PaymentController controller;

    private PaymentMethodEntity samplePaymentMethod;
    private PaymentEntity samplePayment;

    @BeforeEach
    void setUp() {
        controller = new PaymentController(paymentRepository, paymentMethodRepository);

        samplePaymentMethod = new PaymentMethodEntity("Credit Card");
        setId(samplePaymentMethod, 1L);

        samplePayment = new PaymentEntity(samplePaymentMethod, 500L, new Date(1713484800000L)); // 2024-04-19
        setId(samplePayment, 1L);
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
    void getAll_returnsAllPayments() {
        when(paymentRepository.findAll()).thenReturn(List.of(samplePayment));

        List<PaymentResponse> result = controller.getAll();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).id()).isEqualTo(1L);
        assertThat(result.get(0).value()).isEqualTo(500L);
        assertThat(result.get(0).paymentMethod().id()).isEqualTo(1L);
        assertThat(result.get(0).paymentMethod().name()).isEqualTo("Credit Card");
    }

    @Test
    void getAll_returnsEmptyListWhenNoPayments() {
        when(paymentRepository.findAll()).thenReturn(List.of());

        List<PaymentResponse> result = controller.getAll();

        assertThat(result).isEmpty();
    }

    @Test
    void getById_returnsPayment() {
        when(paymentRepository.findById(1L)).thenReturn(Optional.of(samplePayment));

        PaymentResponse result = controller.getById(1L);

        assertThat(result.id()).isEqualTo(1L);
        assertThat(result.value()).isEqualTo(500L);
        assertThat(result.paymentMethod().id()).isEqualTo(1L);
        assertThat(result.paymentMethod().name()).isEqualTo("Credit Card");
        assertThat(result.dateOfPayment()).isNotNull();
    }

    @Test
    void getById_throwsWhenNotFound() {
        when(paymentRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.getById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
    }

    @Test
    void create_savesAndReturnsResponse() {
        var request = new PaymentRequest(1L, 1000L, LocalDate.of(2026, 4, 19));
        var savedPayment = new PaymentEntity(samplePaymentMethod, 1000L, new Date(1776556800000L));
        setId(savedPayment, 2L);

        when(paymentMethodRepository.findById(1L)).thenReturn(Optional.of(samplePaymentMethod));
        when(paymentRepository.save(any(PaymentEntity.class))).thenReturn(savedPayment);

        PaymentResponse result = controller.create(request);

        assertThat(result.id()).isEqualTo(2L);
        assertThat(result.value()).isEqualTo(1000L);
        assertThat(result.paymentMethod().id()).isEqualTo(1L);
        verify(paymentRepository).save(any(PaymentEntity.class));
    }

    @Test
    void create_throwsWhenPaymentMethodNotFound() {
        var request = new PaymentRequest(99L, 1000L, LocalDate.of(2026, 4, 19));

        when(paymentMethodRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> controller.create(request))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(paymentRepository, never()).save(any());
    }

    @Test
    void delete_deletesWhenExists() {
        when(paymentRepository.existsById(1L)).thenReturn(true);

        controller.delete(1L);

        verify(paymentRepository).deleteById(1L);
    }

    @Test
    void delete_throwsWhenNotFound() {
        when(paymentRepository.existsById(99L)).thenReturn(false);

        assertThatThrownBy(() -> controller.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessageContaining("99");
        verify(paymentRepository, never()).deleteById(any());
    }
}
