package com.alquiler.service;

import com.alquiler.dto.VehiculoRequest;
import com.alquiler.exception.BusinessException;
import com.alquiler.exception.NotFoundException;
import com.alquiler.model.TipoVehiculo;
import com.alquiler.model.Vehiculo;
import com.alquiler.repository.VehiculoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class VehiculoService {

    private final VehiculoRepository repository;

    @Transactional(readOnly = true)
    public List<Vehiculo> listar(TipoVehiculo tipo, Boolean disponible) {
        return repository.findAll().stream()
                .filter(v -> tipo == null || v.getTipo() == tipo)
                .filter(v -> disponible == null || v.getDisponible().equals(disponible))
                .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                .toList();
    }

    @Transactional(readOnly = true)
    public Vehiculo obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Vehículo no encontrado: " + id));
    }

    @Transactional
    public Vehiculo crear(VehiculoRequest req) {
        if (repository.existsByPlacaIgnoreCase(req.placa())) {
            throw new BusinessException("Ya existe un vehículo con la placa " + req.placa(), HttpStatus.CONFLICT);
        }
        return repository.save(Vehiculo.builder()
                .marca(req.marca()).modelo(req.modelo())
                .placa(req.placa().toUpperCase())
                .tipo(req.tipo()).tarifaDiaria(req.tarifaDiaria())
                .disponible(true).build());
    }
}
