
package org.example.itineraryservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Bean
    public JwtDecoder jwtDecoder() {

        byte[] keyBytes = Base64.getDecoder()
            .decode(jwtSecret.trim());

        if (keyBytes.length < 32) {
            throw new IllegalStateException(
                "JWT_SECRET doit contenir au moins 256 bits."
            );
        }

        SecretKey secretKey = new SecretKeySpec(
            keyBytes,
            "HmacSHA256"
        );

        return NimbusJwtDecoder
            .withSecretKey(secretKey)
            .macAlgorithm(MacAlgorithm.HS256)
            .build();
    }

    @Bean
    public JwtAuthenticationConverter
    jwtAuthenticationConverter() {

        JwtAuthenticationConverter converter =
            new JwtAuthenticationConverter();

        converter.setJwtGrantedAuthoritiesConverter(jwt -> {

            String role = jwt.getClaimAsString("role");

            if ("ADMIN".equals(role) ||
                "USER".equals(role)) {

                return List.of(
                    new SimpleGrantedAuthority("ROLE_" + role)
                );
            }

            return List.of();
        });

        return converter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
        HttpSecurity http) throws Exception {

        http
            .csrf(AbstractHttpConfigurer::disable)

            .httpBasic(AbstractHttpConfigurer::disable)

            .formLogin(AbstractHttpConfigurer::disable)

            .sessionManagement(session ->
                session.sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS
                )
            )

            .authorizeHttpRequests(auth -> auth

                // Health check public
                .requestMatchers(
                    "/actuator/health"
                ).permitAll()

                // Consulter tous les itineraires : ADMIN
                .requestMatchers(
                    HttpMethod.GET,
                    "/api/itineraries"
                ).hasRole("ADMIN")

                // Creer un itineraire : ADMIN et USER
                .requestMatchers(
                    HttpMethod.POST,
                    "/api/itineraries"
                ).hasAnyRole("ADMIN", "USER")

                // Recherche par destination : ADMIN
                .requestMatchers(
                    "/api/itineraries/destination/**"
                ).hasRole("ADMIN")

                // Autres operations sur les itineraires
                .requestMatchers(
                    "/api/itineraries/**"
                ).hasAnyRole("ADMIN", "USER")

                // Refuser les autres requetes
                .anyRequest().denyAll()
            )

            .oauth2ResourceServer(oauth2 ->
                oauth2.jwt(jwt -> jwt
                    .decoder(jwtDecoder())
                    .jwtAuthenticationConverter(
                        jwtAuthenticationConverter()
                    )
                )
            );

        return http.build();
    }
}
