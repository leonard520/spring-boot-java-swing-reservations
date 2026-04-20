package com.danielmichalski.reservations.web.report;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.danielmichalski.reservations.domain.client.service.ClientService;
import com.danielmichalski.reservations.domain.payment.service.PaymentMethodService;
import com.danielmichalski.reservations.domain.room.service.RoomStatusService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ClientService clientService;
    private final PaymentMethodService paymentMethodService;
    private final RoomStatusService roomStatusService;

    public ReportController(ClientService clientService,
                            PaymentMethodService paymentMethodService,
                            RoomStatusService roomStatusService) {
        this.clientService = clientService;
        this.paymentMethodService = paymentMethodService;
        this.roomStatusService = roomStatusService;
    }

    @GetMapping("/client-reservations")
    public List<ClientReservationCountResponse> getClientReservations() {
        return clientService.getClientReservationsCount().stream()
                .map(ClientReservationCountResponse::from)
                .toList();
    }

    @GetMapping("/payment-methods")
    public List<PaymentMethodCountResponse> getPaymentMethods() {
        return paymentMethodService.getPaymentMethodCount().stream()
                .map(PaymentMethodCountResponse::from)
                .toList();
    }

    @GetMapping("/room-statuses")
    public List<RoomStatusCountResponse> getRoomStatuses() {
        return roomStatusService.getRoomStatusesCount().stream()
                .map(RoomStatusCountResponse::from)
                .toList();
    }
}
