
package org.example.notificationservice.repository;

import org.example.notificationservice.entity.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationRepository
    extends JpaRepository<Notification, Long> {

    // Toutes les notifications d'un utilisateur
    List<Notification> findByUserIdOrderByCreatedAtDesc(
        Long userId
    );

    // Notifications non lues
    List<Notification> findByUserIdAndIsReadFalseOrderByCreatedAtDesc(
        Long userId
    );

    // Compter les notifications non lues
    long countByUserIdAndIsReadFalse(
        Long userId
    );

    // Vérifier si une notification existe déjà
    boolean existsByItineraryId(
        Long itineraryId
    );

    // Rechercher par itinéraire
    Optional<Notification> findByItineraryId(
        Long itineraryId
    );
}
