
package org.example.itineraryservice.service;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CurrentUserService {

    // Recuperer l'identifiant depuis le JWT
    public Long getCurrentUserId() {

        Authentication authentication =
            SecurityContextHolder.getContext()
                .getAuthentication();

        if (authentication instanceof
            JwtAuthenticationToken jwtAuthentication) {

            Object userId = jwtAuthentication
                .getToken()
                .getClaims()
                .get("userId");

            if (userId instanceof Number number) {
                return number.longValue();
            }
        }

        throw new ResponseStatusException(
            HttpStatus.UNAUTHORIZED,
            "Utilisateur non authentifie"
        );
    }

    // Verifier si l'utilisateur est ADMIN
    public boolean isAdmin() {

        Authentication authentication =
            SecurityContextHolder.getContext()
                .getAuthentication();

        return authentication != null &&
            authentication.getAuthorities()
                .stream()
                .anyMatch(authority ->
                    authority.getAuthority()
                        .equals("ROLE_ADMIN")
                );
    }

    // Verifier le proprietaire de l'itineraire
    public void checkOwnership(Long userId) {

        if (!isAdmin() &&
            !getCurrentUserId().equals(userId)) {

            throw new ResponseStatusException(
                HttpStatus.FORBIDDEN,
                "Acces interdit a cet itineraire"
            );
        }
    }
}
