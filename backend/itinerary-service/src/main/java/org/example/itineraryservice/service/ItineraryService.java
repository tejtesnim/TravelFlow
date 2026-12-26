
package org.example.itineraryservice.service;

import feign.FeignException;
import org.example.itineraryservice.client.DestinationClient;
import org.example.itineraryservice.dto.DestinationDTO;
import org.example.itineraryservice.dto.ItineraryDTO;
import org.example.itineraryservice.entity.Itinerary;
import org.example.itineraryservice.event.ItineraryCreatedEvent;
import org.example.itineraryservice.exception.InvalidItineraryException;
import org.example.itineraryservice.exception.ResourceNotFoundException;
import org.example.itineraryservice.exception.ServiceUnavailableException;
import org.example.itineraryservice.repository.ItineraryRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class ItineraryService {

    private final ItineraryRepository itineraryRepository;
    private final DestinationClient destinationClient;
    private final ApplicationEventPublisher eventPublisher;
    private final CurrentUserService currentUserService;

    public ItineraryService(
        ItineraryRepository itineraryRepository,
        DestinationClient destinationClient,
        ApplicationEventPublisher eventPublisher,
        CurrentUserService currentUserService) {

        this.itineraryRepository = itineraryRepository;
        this.destinationClient = destinationClient;
        this.eventPublisher = eventPublisher;
        this.currentUserService = currentUserService;
    }

    // Consulter tous les itineraires : ADMIN
    @Transactional(readOnly = true)
    public List<ItineraryDTO> getAllItineraries() {

        if (!currentUserService.isAdmin()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Acces reserve aux administrateurs"
            );
        }

        return itineraryRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter mes propres itineraires
    @Transactional(readOnly = true)
    public List<ItineraryDTO> getMyItineraries() {

        Long userId = currentUserService.getCurrentUserId();

        return itineraryRepository.findByUserId(userId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter un itineraire par ID
    @Transactional(readOnly = true)
    public ItineraryDTO getItineraryById(Long id) {

        Itinerary itinerary = findItinerary(id);

        currentUserService.checkOwnership(
            itinerary.getUserId()
        );

        return toDTO(itinerary);
    }

    // Consulter les itineraires d'un utilisateur
    @Transactional(readOnly = true)
    public List<ItineraryDTO> getByUserId(Long userId) {

        currentUserService.checkOwnership(userId);

        return itineraryRepository.findByUserId(userId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter les itineraires par destination : ADMIN
    @Transactional(readOnly = true)
    public List<ItineraryDTO> getByDestinationId(
        Long destinationId) {

        if (!currentUserService.isAdmin()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Acces reserve aux administrateurs"
            );
        }

        return itineraryRepository
            .findByDestinationId(destinationId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Creer un itineraire
    public ItineraryDTO createItinerary(ItineraryDTO dto) {

        // Recuperation du userId depuis le JWT
        Long userId = currentUserService.getCurrentUserId();

        validateDates(
            dto.getStartDate(),
            dto.getEndDate()
        );

        // Communication synchrone OpenFeign
        DestinationDTO destination =
            verifyDestination(dto.getDestinationId());

        Itinerary itinerary = new Itinerary();

        itinerary.setDestinationId(dto.getDestinationId());
        itinerary.setUserId(userId);
        itinerary.setStartDate(dto.getStartDate());
        itinerary.setEndDate(dto.getEndDate());

        Itinerary savedItinerary =
            itineraryRepository.save(itinerary);

        // Evenement destine a RabbitMQ
        ItineraryCreatedEvent event =
            new ItineraryCreatedEvent(
                savedItinerary.getId(),
                savedItinerary.getUserId(),
                savedItinerary.getDestinationId(),
                destination.getName(),
                savedItinerary.getStartDate(),
                savedItinerary.getEndDate()
            );

        eventPublisher.publishEvent(event);

        return toDTO(savedItinerary);
    }

    // Modifier un itineraire
    public ItineraryDTO updateItinerary(
        Long id,
        ItineraryDTO dto) {

        Itinerary itinerary = findItinerary(id);

        // Verification du proprietaire
        currentUserService.checkOwnership(
            itinerary.getUserId()
        );

        validateDates(
            dto.getStartDate(),
            dto.getEndDate()
        );

        verifyDestination(dto.getDestinationId());

        itinerary.setDestinationId(dto.getDestinationId());
        itinerary.setStartDate(dto.getStartDate());
        itinerary.setEndDate(dto.getEndDate());

        // Le userId ne peut pas etre modifie

        return toDTO(
            itineraryRepository.save(itinerary)
        );
    }

    // Supprimer un itineraire
    public void deleteItinerary(Long id) {

        Itinerary itinerary = findItinerary(id);

        currentUserService.checkOwnership(
            itinerary.getUserId()
        );

        itineraryRepository.delete(itinerary);
    }

    // Rechercher un itineraire
    private Itinerary findItinerary(Long id) {

        return itineraryRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Itineraire introuvable : " + id
                )
            );
    }

    // Validation des dates
    private void validateDates(
        LocalDate startDate,
        LocalDate endDate) {

        if (startDate == null || endDate == null) {

            throw new InvalidItineraryException(
                "Les dates sont obligatoires"
            );
        }

        if (endDate.isBefore(startDate)) {

            throw new InvalidItineraryException(
                "La date de fin doit etre apres ou egale a la date de debut"
            );
        }
    }

    // Verifier la destination via OpenFeign
    private DestinationDTO verifyDestination(
        Long destinationId) {

        try {

            DestinationDTO destination =
                destinationClient.getDestinationById(
                    destinationId
                );

            if (destination == null) {

                throw new ResourceNotFoundException(
                    "Destination introuvable : "
                        + destinationId
                );
            }

            return destination;

        } catch (FeignException.NotFound e) {

            throw new ResourceNotFoundException(
                "Destination introuvable : "
                    + destinationId
            );

        } catch (FeignException e) {

            throw new ServiceUnavailableException(
                "Impossible de communiquer avec Destination Service"
            );
        }
    }

    // Conversion Entity vers DTO
    private ItineraryDTO toDTO(Itinerary itinerary) {

        return new ItineraryDTO(
            itinerary.getId(),
            itinerary.getDestinationId(),
            itinerary.getUserId(),
            itinerary.getStartDate(),
            itinerary.getEndDate()
        );
    }
}
