package com.danielmichalski.reservations.web.report;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.danielmichalski.reservations.domain.client.dto.ClientReservationCountDto;
import com.danielmichalski.reservations.domain.client.service.ClientService;
import com.danielmichalski.reservations.domain.payment.dto.PaymentMethodCountDto;
import com.danielmichalski.reservations.domain.payment.service.PaymentMethodService;
import com.danielmichalski.reservations.domain.room.dto.RoomStatusesCountDto;
import com.danielmichalski.reservations.domain.room.service.RoomStatusService;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportControllerTest {

    @Mock
    private ClientService clientService;

    @Mock
    private PaymentMethodService paymentMethodService;

    @Mock
    private RoomStatusService roomStatusService;

    private ReportController controller;

    @BeforeEach
    void setUp() {
        controller = new ReportController(clientService, paymentMethodService, roomStatusService);
    }

    @Test
    void getClientReservations_returnsData() {
        var dto = new ClientReservationCountDto("John Doe", "john@example.com", 5);
        when(clientService.getClientReservationsCount()).thenReturn(List.of(dto));

        List<ClientReservationCountResponse> result = controller.getClientReservations();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("John Doe");
        assertThat(result.get(0).email()).isEqualTo("john@example.com");
        assertThat(result.get(0).count()).isEqualTo(5);
    }

    @Test
    void getClientReservations_returnsEmptyList() {
        when(clientService.getClientReservationsCount()).thenReturn(List.of());

        List<ClientReservationCountResponse> result = controller.getClientReservations();

        assertThat(result).isEmpty();
    }

    @Test
    void getPaymentMethods_returnsData() {
        var dto = new PaymentMethodCountDto("Credit Card", 10);
        when(paymentMethodService.getPaymentMethodCount()).thenReturn(List.of(dto));

        List<PaymentMethodCountResponse> result = controller.getPaymentMethods();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("Credit Card");
        assertThat(result.get(0).count()).isEqualTo(10);
    }

    @Test
    void getPaymentMethods_returnsEmptyList() {
        when(paymentMethodService.getPaymentMethodCount()).thenReturn(List.of());

        List<PaymentMethodCountResponse> result = controller.getPaymentMethods();

        assertThat(result).isEmpty();
    }

    @Test
    void getRoomStatuses_returnsData() {
        var dto = new RoomStatusesCountDto("Available", 15);
        when(roomStatusService.getRoomStatusesCount()).thenReturn(List.of(dto));

        List<RoomStatusCountResponse> result = controller.getRoomStatuses();

        assertThat(result).hasSize(1);
        assertThat(result.get(0).status()).isEqualTo("Available");
        assertThat(result.get(0).count()).isEqualTo(15);
    }

    @Test
    void getRoomStatuses_returnsEmptyList() {
        when(roomStatusService.getRoomStatusesCount()).thenReturn(List.of());

        List<RoomStatusCountResponse> result = controller.getRoomStatuses();

        assertThat(result).isEmpty();
    }
}
