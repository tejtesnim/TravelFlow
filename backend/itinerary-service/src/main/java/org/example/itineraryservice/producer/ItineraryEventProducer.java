
package org.example.itineraryservice.producer;

import org.example.itineraryservice.config.RabbitConfig;
import org.example.itineraryservice.event.ItineraryCreatedEvent;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;

@Component
public class ItineraryEventProducer {

    private final RabbitTemplate rabbitTemplate;

    public ItineraryEventProducer(
        RabbitTemplate rabbitTemplate) {

        this.rabbitTemplate = rabbitTemplate;
    }

    @TransactionalEventListener(
        phase = TransactionPhase.AFTER_COMMIT
    )
    public void publishItineraryCreated(
        ItineraryCreatedEvent event) {

        rabbitTemplate.convertAndSend(
            RabbitConfig.ITINERARY_EXCHANGE,
            RabbitConfig.ITINERARY_CREATED_ROUTING_KEY,
            event
        );

        System.out.println(
            "Événement envoyé à RabbitMQ : itinéraire "
                + event.getItineraryId()
        );
    }
}
