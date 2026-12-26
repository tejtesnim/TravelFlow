
package org.example.authservice.security;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;

import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter
    extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CustomUserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
        JwtService jwtService,
        CustomUserDetailsService userDetailsService) {

        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain)
        throws ServletException, IOException {

        String authHeader =
            request.getHeader("Authorization");

        // Vérifier la présence du token
        if (authHeader == null
            || !authHeader.startsWith("Bearer ")) {

            filterChain.doFilter(request, response);
            return;
        }

        // Extraire le token JWT
        String jwt = authHeader.substring(7);

        try {

            // Extraire l'email
            String email = jwtService.extractEmail(jwt);

            if (email != null
                && SecurityContextHolder.getContext()
                .getAuthentication() == null) {

                UserDetails userDetails =
                    userDetailsService
                        .loadUserByUsername(email);

                // Vérifier la validité du token
                if (jwtService.isTokenValid(
                    jwt,
                    userDetails.getUsername())) {

                    UsernamePasswordAuthenticationToken
                        authToken =
                        new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                        );

                    authToken.setDetails(
                        new WebAuthenticationDetailsSource()
                            .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                        .setAuthentication(authToken);

                } else {

                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Token JWT invalide"
                    );

                    return;
                }
            }

        } catch (JwtException
                 | IllegalArgumentException
                 | UsernameNotFoundException e) {

            SecurityContextHolder.clearContext();

            response.sendError(
                HttpServletResponse.SC_UNAUTHORIZED,
                "Token JWT invalide ou expire"
            );

            return;
        }

        filterChain.doFilter(request, response);
    }
}
