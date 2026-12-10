package com.alquiler.controller;

import com.alquiler.dto.VehiculoRequest;
import com.alquiler.model.TipoVehiculo;
import com.alquiler.model.Vehiculo;
import com.alquiler.service.VehiculoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehiculos")
@RequiredArgsConstructor
public class VehiculoController {

    private final VehiculoService service;

    @GetMapping
    public List<Vehiculo> listar(@RequestParam(required = false) TipoVehiculo tipo,
                                 @RequestParam(required = false) Boolean disponible) {
        return service.listar(tipo, disponible);
    }

    @GetMapping("/{id}")
    public Vehiculo obtener(@PathVariable Long id) {
        return service.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Vehiculo crear(@Valid @RequestBody VehiculoRequest req) {
        return service.crear(req);
    }
}
