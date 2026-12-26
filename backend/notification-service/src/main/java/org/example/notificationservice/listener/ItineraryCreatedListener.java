
package org.example.notificationservice.listener;

import org.example.notificationservice.config.RabbitConfig;
import org.example.notificationservice.event.ItineraryCreatedEvent;
import org.example.notificationservice.service.NotificationService;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class ItineraryCreatedListener {

    private final NotificationService notificationService;

    public ItineraryCreatedListener(
        NotificationService notificationService) {

        this.notificationService = notificationService;
    }

    @RabbitListener(
        queues = RabbitConfig.ITINERARY_CREATED_QUEUE
    )
    public void handleItineraryCreated(
        ItineraryCreatedEvent event) {

        System.out.println(
            "Nouvel événement RabbitMQ reçu !"
        );

        System.out.println(
            "Itinéraire ID : " + event.getItineraryId()
        );

        System.out.println(
            "Utilisateur ID : " + event.getUserId()
        );

        System.out.println(
            "Destination : " + event.getDestinationName()
        );

        notificationService.createNotification(
            event.getUserId(),
            event.getItineraryId(),
            event.getDestinationName(),
            event.getStartDate(),
            event.getEndDate()
        );

        System.out.println(
            "Événement traité avec succès !"
        );
    }
}
