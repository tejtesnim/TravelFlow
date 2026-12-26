
package org.example.itineraryservice.config;

import org.springframework.amqp.core.*;
import org.springframework.amqp.rabbit.core.RabbitAdmin;
import org.springframework.amqp.rabbit.connection.ConnectionFactory;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.amqp.support.converter.JacksonJsonMessageConverter;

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
            ITINERARY_EXCHANGE, true, false
        );
    }

    @Bean
    public Queue itineraryCreatedQueue() {
        return new Queue(
            ITINERARY_CREATED_QUEUE, true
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
    public RabbitAdmin rabbitAdmin(
        ConnectionFactory connectionFactory) {

        return new RabbitAdmin(connectionFactory);
    }

    @Bean
    public ApplicationRunner initializeRabbitMQ(
        RabbitAdmin rabbitAdmin) {

        return args -> {
            rabbitAdmin.initialize();
            System.out.println(
                "Configuration RabbitMQ initialisée !"
            );
        };
    }
    @Bean
    public JacksonJsonMessageConverter jsonMessageConverter() {
        return new JacksonJsonMessageConverter();
    }
}
