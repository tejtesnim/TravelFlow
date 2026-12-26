
package org.example.itineraryservice.controller;

import jakarta.validation.Valid;
import org.example.itineraryservice.dto.ItineraryDTO;
import org.example.itineraryservice.service.ItineraryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/itineraries")
public class ItineraryController {

    private final ItineraryService itineraryService;

    public ItineraryController(
        ItineraryService itineraryService) {

        this.itineraryService = itineraryService;
    }

    // Consulter tous les itineraires : ADMIN
    @GetMapping
    public List<ItineraryDTO> getAllItineraries() {

        return itineraryService.getAllItineraries();
    }

    // Consulter mes propres itineraires
    @GetMapping("/me")
    public List<ItineraryDTO> getMyItineraries() {

        return itineraryService.getMyItineraries();
    }

    // Consulter un itineraire par ID
    @GetMapping("/{id}")
    public ItineraryDTO getItineraryById(
        @PathVariable("id") Long id) {

        return itineraryService.getItineraryById(id);
    }

    // Creer un itineraire
    @PostMapping
    public ResponseEntity<ItineraryDTO> createItinerary(
        @Valid @RequestBody ItineraryDTO dto) {

        return ResponseEntity
            .status(HttpStatus.CREATED)
            .body(itineraryService.createItinerary(dto));
    }

    // Modifier un itineraire
    @PutMapping("/{id}")
    public ItineraryDTO updateItinerary(
        @PathVariable("id") Long id,
        @Valid @RequestBody ItineraryDTO dto) {

        return itineraryService.updateItinerary(id, dto);
    }

    // Supprimer un itineraire
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteItinerary(
        @PathVariable("id") Long id) {

        itineraryService.deleteItinerary(id);

        return ResponseEntity.noContent().build();
    }

    // Consulter les itineraires d'un utilisateur
    @GetMapping("/user/{userId}")
    public List<ItineraryDTO> getByUserId(
        @PathVariable("userId") Long userId) {

        return itineraryService.getByUserId(userId);
    }

    // Consulter les itineraires par destination
    @GetMapping("/destination/{destinationId}")
    public List<ItineraryDTO> getByDestinationId(
        @PathVariable("destinationId") Long destinationId) {

        return itineraryService.getByDestinationId(
            destinationId
        );
    }
}
