package org.example.notificationservice.service;

import org.example.notificationservice.dto.NotificationDTO;
import org.example.notificationservice.entity.Notification;
import org.example.notificationservice.exception.ResourceNotFoundException;
import org.example.notificationservice.repository.NotificationRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final CurrentUserService currentUserService;

    public NotificationService(
        NotificationRepository notificationRepository,
        CurrentUserService currentUserService
    ) {
        this.notificationRepository = notificationRepository;
        this.currentUserService = currentUserService;
    }

    // Creation automatique via RabbitMQ
    public void createNotification(
        Long userId,
        Long itineraryId,
        String destinationName,
        LocalDate startDate,
        LocalDate endDate
    ) {

        if (notificationRepository.existsByItineraryId(itineraryId)) {
            return;
        }

        DateTimeFormatter formatter =
            DateTimeFormatter.ofPattern("dd/MM/yyyy");

        String message = "Votre voyage à "
            + destinationName
            + " du "
            + startDate.format(formatter)
            + " au "
            + endDate.format(formatter)
            + " a été créé avec succès.";

        Notification notification = new Notification();

        notification.setUserId(userId);
        notification.setItineraryId(itineraryId);
        notification.setMessage(message);
        notification.setCreatedAt(LocalDateTime.now());
        notification.setIsRead(false);

        notificationRepository.save(notification);

        System.out.println(
            "Notification créée pour l'utilisateur : " + userId
        );
    }

    // Consulter toutes les notifications : ADMIN
    @Transactional(readOnly = true)
    public List<NotificationDTO> getAllNotifications() {

        if (!currentUserService.isAdmin()) {
            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Acces reserve aux administrateurs"
            );
        }

        return notificationRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter mes notifications
    @Transactional(readOnly = true)
    public List<NotificationDTO> getMyNotifications() {

        Long userId = currentUserService.getCurrentUserId();

        return getByUserId(userId);
    }

    // Consulter une notification par ID
    @Transactional(readOnly = true)
    public NotificationDTO getNotificationById(Long id) {

        Notification notification = findNotification(id);

        currentUserService.checkOwnership(
            notification.getUserId()
        );

        return toDTO(notification);
    }

    // Consulter les notifications d'un utilisateur
    @Transactional(readOnly = true)
    public List<NotificationDTO> getByUserId(Long userId) {

        currentUserService.checkOwnership(userId);

        return notificationRepository
            .findByUserIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter les notifications non lues
    @Transactional(readOnly = true)
    public List<NotificationDTO> getUnreadNotifications(Long userId) {

        currentUserService.checkOwnership(userId);

        return notificationRepository
            .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // Consulter mes notifications non lues
    @Transactional(readOnly = true)
    public List<NotificationDTO> getMyUnreadNotifications() {

        Long userId = currentUserService.getCurrentUserId();

        return getUnreadNotifications(userId);
    }

    // Compter les notifications non lues
    @Transactional(readOnly = true)
    public long countUnreadNotifications(Long userId) {

        currentUserService.checkOwnership(userId);

        return notificationRepository
            .countByUserIdAndIsReadFalse(userId);
    }

    // Compter mes notifications non lues
    @Transactional(readOnly = true)
    public long countMyUnreadNotifications() {

        Long userId = currentUserService.getCurrentUserId();

        return countUnreadNotifications(userId);
    }

    // Marquer une notification comme lue
    public NotificationDTO markAsRead(Long id) {

        Notification notification = findNotification(id);

        currentUserService.checkOwnership(
            notification.getUserId()
        );

        notification.setIsRead(true);

        return toDTO(
            notificationRepository.save(notification)
        );
    }

    // Marquer toutes les notifications comme lues
    public void markAllAsRead(Long userId) {

        currentUserService.checkOwnership(userId);

        List<Notification> notifications =
            notificationRepository
                .findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);

        notifications.forEach(notification ->
            notification.setIsRead(true)
        );

        notificationRepository.saveAll(notifications);
    }

    // Marquer toutes mes notifications comme lues
    public void markAllMyNotificationsAsRead() {

        Long userId = currentUserService.getCurrentUserId();

        markAllAsRead(userId);
    }

    // Supprimer une notification
    public void deleteNotification(Long id) {

        Notification notification = findNotification(id);

        currentUserService.checkOwnership(
            notification.getUserId()
        );

        notificationRepository.delete(notification);
    }

    // Rechercher une notification
    private Notification findNotification(Long id) {

        return notificationRepository.findById(id)
            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Notification introuvable : " + id
                )
            );
    }

    // Conversion Entity vers DTO
    private NotificationDTO toDTO(Notification notification) {

        return new NotificationDTO(
            notification.getId(),
            notification.getUserId(),
            notification.getItineraryId(),
            notification.getMessage(),
            notification.getCreatedAt(),
            notification.getIsRead()
        );
    }
}
