package com.alquiler.service;

import com.alquiler.model.Reserva;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;

/**
 * Cliente hacia el Cloudflare Worker. Es "controlado": con timeouts cortos y
 * cualquier fallo se registra pero NUNCA rompe la creación de la reserva.
 */
@Slf4j
@Component
public class NotificationClient {

    private final RestClient restClient;
    private final String url;
    private final String secret;

    public NotificationClient(@Value("${notification.worker.url:}") String url,
                              @Value("${notification.worker.secret:}") String secret) {
        this.url = url;
        this.secret = secret;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(10));
        this.restClient = RestClient.builder().requestFactory(factory).build();
    }

    public record VehiculoInfo(String marca, String modelo, String placa, String tipo) {}

    public record Payload(Long reservaId, String nombreCliente, String emailCliente,
                          VehiculoInfo vehiculo, String fechaInicio, String fechaFin,
                          String costoTotal) {}

    public void enviarConfirmacion(Reserva r) {
        if (url.isBlank() || secret.isBlank()) {
            log.warn("Worker de notificaciones no configurado; se omite el correo de la reserva {}", r.getId());
            return;
        }
        try {
            var v = r.getVehiculo();
            var payload = new Payload(
                    r.getId(), r.getNombreCliente(), r.getEmailCliente(),
                    new VehiculoInfo(v.getMarca(), v.getModelo(), v.getPlaca(), v.getTipo().name()),
                    r.getFechaInicio().toString(), r.getFechaFin().toString(),
                    r.getCostoTotal().toPlainString());

            restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .header("X-Webhook-Secret", secret)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
            log.info("Notificación enviada para la reserva {}", r.getId());
        } catch (Exception ex) {
            log.error("No se pudo enviar la notificación de la reserva {}: {}", r.getId(), ex.getMessage());
        }
    }
}
