
package org.example.destinationservice.service;

import lombok.RequiredArgsConstructor;
import org.example.destinationservice.dto.DestinationDTO;
import org.example.destinationservice.entity.Destination;
import org.example.destinationservice.exception.ResourceNotFoundException;
import org.example.destinationservice.repository.DestinationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class DestinationService {

    private final DestinationRepository destinationRepository;

    // Afficher toutes les destinations
    @Transactional(readOnly = true)
    public List<DestinationDTO> getAllDestinations() {
        return destinationRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Afficher une destination par ID
    @Transactional(readOnly = true)
    public DestinationDTO getDestinationById(Long id) {
        return toDTO(findDestination(id));
    }

    // Ajouter une destination
    public DestinationDTO createDestination(DestinationDTO dto) {

        Destination destination = Destination.builder()
            .name(dto.getName())
            .country(dto.getCountry())
            .description(dto.getDescription())
            .imageUrl(dto.getImageUrl())
            .build();

        return toDTO(destinationRepository.save(destination));
    }

    // Modifier une destination
    public DestinationDTO updateDestination(
        Long id, DestinationDTO dto) {

        Destination destination = findDestination(id);

        destination.setName(dto.getName());
        destination.setCountry(dto.getCountry());
        destination.setDescription(dto.getDescription());
        destination.setImageUrl(dto.getImageUrl());

        return toDTO(destinationRepository.save(destination));
    }

    // Supprimer une destination
    public void deleteDestination(Long id) {
        Destination destination = findDestination(id);
        destinationRepository.delete(destination);
    }

    // Filtrer les destinations par pays
    @Transactional(readOnly = true)
    public List<DestinationDTO> getByCountry(String country) {
        return destinationRepository
            .findByCountryIgnoreCase(country)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Rechercher une destination par nom
    @Transactional(readOnly = true)
    public List<DestinationDTO> searchDestinations(String name) {
        return destinationRepository
            .findByNameContainingIgnoreCase(name)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Vérifier l'existence d'une destination
    private Destination findDestination(Long id) {
        return destinationRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Destination introuvable : " + id
                )
            );
    }

    // Convertir une entité en DTO
    private DestinationDTO toDTO(Destination destination) {
        return DestinationDTO.builder()
            .id(destination.getId())
            .name(destination.getName())
            .country(destination.getCountry())
            .description(destination.getDescription())
            .imageUrl(destination.getImageUrl())
            .build();
    }
}
