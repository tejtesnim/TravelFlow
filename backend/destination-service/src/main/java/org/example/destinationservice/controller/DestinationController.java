
package org.example.destinationservice.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.example.destinationservice.dto.DestinationDTO;
import org.example.destinationservice.service.DestinationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/destinations")
@RequiredArgsConstructor
public class DestinationController {

    private final DestinationService destinationService;

    // Afficher toutes les destinations
    @GetMapping
    public List<DestinationDTO> getAllDestinations() {
        return destinationService.getAllDestinations();
    }

    // Afficher une destination par ID
    @GetMapping("/{id}")
    public DestinationDTO getDestinationById(
        @PathVariable Long id) {

        return destinationService.getDestinationById(id);
    }

    // Ajouter une destination
    @PostMapping
    public ResponseEntity<DestinationDTO> createDestination(
        @Valid @RequestBody DestinationDTO dto) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(destinationService.createDestination(dto));
    }

    // Modifier une destination
    @PutMapping("/{id}")
    public DestinationDTO updateDestination(
        @PathVariable Long id,
        @Valid @RequestBody DestinationDTO dto) {

        return destinationService.updateDestination(id, dto);
    }

    // Supprimer une destination
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDestination(
        @PathVariable Long id) {

        destinationService.deleteDestination(id);

        return ResponseEntity.noContent().build();
    }

    // Filtrer les destinations par pays
    @GetMapping("/country")
    public List<DestinationDTO> getByCountry(
        @RequestParam String country) {

        return destinationService.getByCountry(country);
    }

    // Rechercher une destination par nom
    @GetMapping("/search")
    public List<DestinationDTO> searchDestinations(
        @RequestParam String name) {

        return destinationService.searchDestinations(name);
    }
}
