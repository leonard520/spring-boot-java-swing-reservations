package com.danielmichalski.reservations.web.payment;

import java.util.List;

import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.danielmichalski.reservations.domain.payment.repository.PaymentMethodRepository;

@RestController
@RequestMapping("/api/payment-methods")
public class PaymentMethodController {

    private final PaymentMethodRepository paymentMethodRepository;

    public PaymentMethodController(PaymentMethodRepository paymentMethodRepository) {
        this.paymentMethodRepository = paymentMethodRepository;
    }

    @GetMapping
    public List<PaymentMethodResponse> getAll() {
        return paymentMethodRepository.findAll().stream()
                .map(PaymentMethodResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public PaymentMethodResponse getById(@PathVariable Long id) {
        return paymentMethodRepository.findById(id)
                .map(PaymentMethodResponse::from)
                .orElseThrow(() -> new EntityNotFoundException("Payment method not found with id: " + id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PaymentMethodResponse create(@Valid @RequestBody PaymentMethodRequest request) {
        var entity = request.toEntity();
        var saved = paymentMethodRepository.save(entity);
        return PaymentMethodResponse.from(saved);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        if (!paymentMethodRepository.existsById(id)) {
            throw new EntityNotFoundException("Payment method not found with id: " + id);
        }
        paymentMethodRepository.deleteById(id);
    }
}
