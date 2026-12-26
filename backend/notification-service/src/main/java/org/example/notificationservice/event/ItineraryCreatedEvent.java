
package org.example.notificationservice.event;

import java.time.LocalDate;

public class ItineraryCreatedEvent {

    private Long itineraryId;
    private Long userId;
    private Long destinationId;
    private String destinationName;
    private LocalDate startDate;
    private LocalDate endDate;

    // Constructeur vide
    public ItineraryCreatedEvent() {
    }

    // Constructeur complet
    public ItineraryCreatedEvent(
        Long itineraryId,
        Long userId,
        Long destinationId,
        String destinationName,
        LocalDate startDate,
        LocalDate endDate) {

        this.itineraryId = itineraryId;
        this.userId = userId;
        this.destinationId = destinationId;
        this.destinationName = destinationName;
        this.startDate = startDate;
        this.endDate = endDate;
    }

    public Long getItineraryId() {
        return itineraryId;
    }

    public void setItineraryId(Long itineraryId) {
        this.itineraryId = itineraryId;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getDestinationId() {
        return destinationId;
    }

    public void setDestinationId(Long destinationId) {
        this.destinationId = destinationId;
    }

    public String getDestinationName() {
        return destinationName;
    }

    public void setDestinationName(String destinationName) {
        this.destinationName = destinationName;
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
