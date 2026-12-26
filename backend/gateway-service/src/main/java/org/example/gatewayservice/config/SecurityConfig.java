package org.example.gatewayservice.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.NimbusReactiveJwtDecoder;
import org.springframework.security.oauth2.jwt.ReactiveJwtDecoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.ReactiveJwtAuthenticationConverterAdapter;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.context.NoOpServerSecurityContextRepository;
import org.springframework.web.cors.reactive.CorsConfigurationSource;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.util.Base64;
import java.util.List;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Bean
    public ReactiveJwtDecoder jwtDecoder() {

        String cleanedSecret = jwtSecret.trim();

        byte[] keyBytes;

        try {
            keyBytes = Base64.getDecoder()
                .decode(cleanedSecret);

        } catch (IllegalArgumentException e) {

            throw new IllegalStateException(
                "JWT_SECRET doit etre une cle Base64 valide.",
                e
            );
        }

        if (keyBytes.length < 32) {

            throw new IllegalStateException(
                "JWT_SECRET doit contenir au moins 256 bits."
            );
        }

        SecretKey secretKey = new SecretKeySpec(
            keyBytes,
            "HmacSHA256"
        );

        return NimbusReactiveJwtDecoder
            .withSecretKey(secretKey)
            .macAlgorithm(MacAlgorithm.HS256)
            .build();
    }

    @Bean
    public ReactiveJwtAuthenticationConverterAdapter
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

        return new ReactiveJwtAuthenticationConverterAdapter(
            converter
        );
    }

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(
        ServerHttpSecurity http,
        CorsConfigurationSource corsConfigurationSource
    ) {

        return http

            // Configuration CORS pour React
            .cors(cors -> cors
                .configurationSource(corsConfigurationSource)
            )

            // Desactiver CSRF
            .csrf(ServerHttpSecurity.CsrfSpec::disable)

            .httpBasic(
                ServerHttpSecurity.HttpBasicSpec::disable
            )

            .formLogin(
                ServerHttpSecurity.FormLoginSpec::disable
            )

            // Authentification sans session
            .securityContextRepository(
                NoOpServerSecurityContextRepository
                    .getInstance()
            )

            .authorizeExchange(auth -> auth

                // Autoriser les requetes CORS preflight
                .pathMatchers(
                    HttpMethod.OPTIONS,
                    "/**"
                ).permitAll()

                // Inscription et connexion publiques
                .pathMatchers(
                    HttpMethod.POST,
                    "/auth-service/api/auth/register",
                    "/auth-service/api/auth/login"
                ).permitAll()

                // Health check
                .pathMatchers(
                    "/actuator/health"
                ).permitAll()

                // Gestion des utilisateurs : ADMIN
                .pathMatchers(
                    "/auth-service/api/users",
                    "/auth-service/api/users/**"
                ).hasRole("ADMIN")

                // Consultation du profil
                .pathMatchers(
                    "/auth-service/api/auth/me"
                ).hasAnyRole("ADMIN", "USER")

                // Consultation des destinations
                .pathMatchers(
                    HttpMethod.GET,
                    "/destination-service/api/destinations",
                    "/destination-service/api/destinations/**"
                ).hasAnyRole("ADMIN", "USER")

                // Gestion des destinations : ADMIN
                .pathMatchers(
                    "/destination-service/api/destinations",
                    "/destination-service/api/destinations/**"
                ).hasRole("ADMIN")

                // Gestion des itineraires
                .pathMatchers(
                    "/itinerary-service/api/itineraries",
                    "/itinerary-service/api/itineraries/**"
                ).hasAnyRole("ADMIN", "USER")

                // Gestion des notifications
                .pathMatchers(
                    "/notification-service/api/notifications",
                    "/notification-service/api/notifications/**"
                ).hasAnyRole("ADMIN", "USER")

                // Refuser les autres routes
                .anyExchange().denyAll()
            )

            // Configuration JWT
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .jwtDecoder(jwtDecoder())
                    .jwtAuthenticationConverter(
                        jwtAuthenticationConverter()
                    )
                )
            )

            .build();
    }
}
