
package org.example.notificationservice.dto;

import java.time.LocalDateTime;

public class NotificationDTO {

    private Long id;
    private Long userId;
    private Long itineraryId;
    private String message;
    private LocalDateTime createdAt;
    private Boolean isRead;

    public NotificationDTO() {
    }

    public NotificationDTO(
        Long id,
        Long userId,
        Long itineraryId,
        String message,
        LocalDateTime createdAt,
        Boolean isRead) {

        this.id = id;
        this.userId = userId;
        this.itineraryId = itineraryId;
        this.message = message;
        this.createdAt = createdAt;
        this.isRead = isRead;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public Long getItineraryId() {
        return itineraryId;
    }

    public void setItineraryId(Long itineraryId) {
        this.itineraryId = itineraryId;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public Boolean getIsRead() {
        return isRead;
    }

    public void setIsRead(Boolean isRead) {
        this.isRead = isRead;
    }
}
