package com.alquiler.controller;

import com.alquiler.dto.ReservaRequest;
import com.alquiler.dto.ReservaResponse;
import com.alquiler.service.ReservaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reservas")
@RequiredArgsConstructor
public class ReservaController {

    private final ReservaService service;

    @GetMapping
    public List<ReservaResponse> listar() {
        return service.listar().stream().map(ReservaResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ReservaResponse crear(@Valid @RequestBody ReservaRequest req) {
        return ReservaResponse.from(service.crear(req));
    }

    @PutMapping("/{id}/finalizar")
    public ReservaResponse finalizar(@PathVariable Long id) {
        return ReservaResponse.from(service.finalizar(id));
    }
}
