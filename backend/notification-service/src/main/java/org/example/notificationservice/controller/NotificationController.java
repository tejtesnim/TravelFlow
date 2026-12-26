package org.example.notificationservice.controller;

import org.example.notificationservice.dto.NotificationDTO;
import org.example.notificationservice.service.NotificationService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(
        NotificationService notificationService
    ) {
        this.notificationService = notificationService;
    }

    // Consulter toutes les notifications : ADMIN
    @GetMapping
    public List<NotificationDTO> getAllNotifications() {

        return notificationService.getAllNotifications();
    }

    // Consulter mes notifications
    @GetMapping("/me")
    public List<NotificationDTO> getMyNotifications() {

        return notificationService.getMyNotifications();
    }

    // Consulter mes notifications non lues
    @GetMapping("/me/unread")
    public List<NotificationDTO> getMyUnreadNotifications() {

        return notificationService.getMyUnreadNotifications();
    }

    // Compter mes notifications non lues
    @GetMapping("/me/unread/count")
    public Map<String, Long> countMyUnreadNotifications() {

        return Map.of(
            "count",
            notificationService.countMyUnreadNotifications()
        );
    }

    // Marquer toutes mes notifications comme lues
    @PatchMapping("/me/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllMyNotificationsAsRead() {

        notificationService.markAllMyNotificationsAsRead();
    }

    // Consulter une notification par ID
    @GetMapping("/{id}")
    public NotificationDTO getNotificationById(
        @PathVariable("id") Long id
    ) {

        return notificationService.getNotificationById(id);
    }

    // Consulter les notifications d'un utilisateur
    @GetMapping("/user/{userId}")
    public List<NotificationDTO> getByUserId(
        @PathVariable("userId") Long userId
    ) {

        return notificationService.getByUserId(userId);
    }

    // Consulter les notifications non lues
    @GetMapping("/user/{userId}/unread")
    public List<NotificationDTO> getUnreadNotifications(
        @PathVariable("userId") Long userId
    ) {

        return notificationService.getUnreadNotifications(userId);
    }

    // Compter les notifications non lues
    @GetMapping("/user/{userId}/unread/count")
    public Map<String, Long> countUnreadNotifications(
        @PathVariable("userId") Long userId
    ) {

        return Map.of(
            "count",
            notificationService.countUnreadNotifications(userId)
        );
    }

    // Marquer une notification comme lue
    @PatchMapping("/{id}/read")
    public NotificationDTO markAsRead(
        @PathVariable("id") Long id
    ) {

        return notificationService.markAsRead(id);
    }

    // Marquer toutes les notifications d'un utilisateur comme lues
    @PatchMapping("/user/{userId}/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllAsRead(
        @PathVariable("userId") Long userId
    ) {

        notificationService.markAllAsRead(userId);
    }

    // Supprimer une notification
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteNotification(
        @PathVariable("id") Long id
    ) {

        notificationService.deleteNotification(id);
    }
}
