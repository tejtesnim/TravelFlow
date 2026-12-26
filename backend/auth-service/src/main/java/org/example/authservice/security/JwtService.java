
package org.example.authservice.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.example.authservice.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secretKey;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    // Récupérer la clé de signature
    private SecretKey getSigningKey() {

        byte[] keyBytes = Decoders.BASE64.decode(secretKey);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    // Générer un token JWT
    public String generateToken(User user) {

        return Jwts.builder()

            .subject(user.getEmail())

            .claim("userId", user.getId())

            .claim("role", user.getRole().name())

            .issuedAt(new Date())

            .expiration(
                new Date(
                    System.currentTimeMillis()
                        + jwtExpiration
                )
            )

            .signWith(
                getSigningKey(),
                Jwts.SIG.HS256
            )

            .compact();
    }

    // Extraire toutes les informations du token
    private Claims extractAllClaims(String token) {

        return Jwts.parser()

            .verifyWith(getSigningKey())

            .build()

            .parseSignedClaims(token)

            .getPayload();
    }

    // Extraire une information spécifique
    public <T> T extractClaim(
        String token,
        Function<Claims, T> claimsResolver) {

        Claims claims = extractAllClaims(token);

        return claimsResolver.apply(claims);
    }

    // Extraire l'email
    public String extractEmail(String token) {

        return extractClaim(token, Claims::getSubject);
    }

    // Extraire l'identifiant utilisateur
    public Long extractUserId(String token) {

        return extractAllClaims(token)
            .get("userId", Long.class);
    }

    // Extraire le rôle
    public String extractRole(String token) {

        return extractAllClaims(token)
            .get("role", String.class);
    }

    // Extraire la date d'expiration
    public Date extractExpiration(String token) {

        return extractClaim(
            token,
            Claims::getExpiration
        );
    }

    // Vérifier si le token est expiré
    public boolean isTokenExpired(String token) {

        return extractExpiration(token)
            .before(new Date());
    }

    // Vérifier la validité du token
    public boolean isTokenValid(
        String token,
        String email) {

        try {

            String extractedEmail = extractEmail(token);

            return extractedEmail.equals(email)
                && !isTokenExpired(token);

        } catch (JwtException | IllegalArgumentException e) {

            return false;
        }
    }
}
