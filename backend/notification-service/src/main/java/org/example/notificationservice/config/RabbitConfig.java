
package org.example.notificationservice.config;

import org.springframework.amqp.core.Binding;
import org.springframework.amqp.core.BindingBuilder;
import org.springframework.amqp.core.DirectExchange;
import org.springframework.amqp.core.Queue;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitConfig {

    public static final String ITINERARY_EXCHANGE =
        "itinerary.exchange";

    public static final String ITINERARY_CREATED_QUEUE =
        "itinerary.created.queue";

    public static final String ITINERARY_CREATED_ROUTING_KEY =
        "itinerary.created";

    @Bean
    public DirectExchange itineraryExchange() {

        return new DirectExchange(
            ITINERARY_EXCHANGE,
            true,
            false
        );
    }

    @Bean
    public Queue itineraryCreatedQueue() {

        return new Queue(
            ITINERARY_CREATED_QUEUE,
            true
        );
    }

    @Bean
    public Binding itineraryCreatedBinding(
        Queue itineraryCreatedQueue,
        DirectExchange itineraryExchange) {

        return BindingBuilder
            .bind(itineraryCreatedQueue)
            .to(itineraryExchange)
            .with(ITINERARY_CREATED_ROUTING_KEY);
    }

    @Bean
    public JacksonJsonMessageConverter jsonMessageConverter() {

        return new JacksonJsonMessageConverter();
    }
}
