
package org.example.itineraryservice.dto;

import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.time.LocalDate;

public class ItineraryDTO {

    private Long id;

    @NotNull(message = "La destination est obligatoire")
    @Positive(message = "L'identifiant doit etre positif")
    private Long destinationId;

    // Identifiant recupere automatiquement depuis le JWT
    private Long userId;

    @NotNull(message = "La date de debut est obligatoire")
    @FutureOrPresent(message = "La date de debut est invalide")
    private LocalDate startDate;

    @NotNull(message = "La date de fin est obligatoire")
    @FutureOrPresent(message = "La date de fin est invalide")
    private LocalDate endDate;

    public ItineraryDTO() {
    }

    public ItineraryDTO(
        Long id,
        Long destinationId,
        Long userId,
        LocalDate startDate,
        LocalDate endDate) {

        this.id = id;
        this.destinationId = destinationId;
        this.userId = userId;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDestinationId() {
        return destinationId;
    }

    public void setDestinationId(Long destinationId) {
        this.destinationId = destinationId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }
}
