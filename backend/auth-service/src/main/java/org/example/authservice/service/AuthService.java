
package org.example.authservice.service;

import org.example.authservice.dto.AuthResponse;
import org.example.authservice.dto.LoginRequest;
import org.example.authservice.dto.RegisterRequest;
import org.example.authservice.dto.UserDTO;

import org.example.authservice.entity.User;
import org.example.authservice.enums.Role;

import org.example.authservice.exception.EmailAlreadyExistsException;
import org.example.authservice.exception.ResourceNotFoundException;
import org.example.authservice.exception.InvalidCredentialsException;
import org.example.authservice.exception.InvalidPasswordException;

import org.example.authservice.repository.UserRepository;
import org.example.authservice.security.JwtService;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class AuthService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    private final JwtService jwtService;

    private final AuthenticationManager authenticationManager;

    public AuthService(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        AuthenticationManager authenticationManager) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    // ========================================
    // 1. INSCRIPTION
    // ========================================

    public AuthResponse register(RegisterRequest request) {

        String email = normalizeEmail(request.getEmail());

        // Verifier si l'email existe
        if (userRepository.existsByEmail(email)) {

            throw new EmailAlreadyExistsException(
                "Cette adresse email est deja utilisee"
            );
        }

        validatePassword(request.getPassword());

        // Creer un nouvel utilisateur
        User user = new User();

        user.setFullName(request.getFullName().trim());

        user.setEmail(email);

        // Hacher le mot de passe
        user.setPassword(
            passwordEncoder.encode(request.getPassword())
        );

        // Attribuer automatiquement le role USER
        user.setRole(Role.USER);

        User savedUser;

        try {

            savedUser = userRepository.saveAndFlush(user);

        } catch (DataIntegrityViolationException e) {

            throw new EmailAlreadyExistsException(
                "Impossible de creer ce compte : email deja utilise"
            );
        }

        // Generer le token JWT
        String token = jwtService.generateToken(savedUser);

        return new AuthResponse(
            token,
            toDTO(savedUser)
        );
    }

    // ========================================
    // 2. CONNEXION
    // ========================================

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {

        String email = normalizeEmail(request.getEmail());

        validatePassword(request.getPassword());

        try {

            authenticationManager.authenticate(

                new UsernamePasswordAuthenticationToken(
                    email,
                    request.getPassword()
                )
            );

        } catch (AuthenticationException e) {

            throw new InvalidCredentialsException(
                "Email ou mot de passe incorrect"
            );
        }

        User user = userRepository.findByEmail(email)

            .orElseThrow(() ->
                new InvalidCredentialsException(
                    "Email ou mot de passe incorrect"
                )
            );

        String token = jwtService.generateToken(user);

        return new AuthResponse(
            token,
            toDTO(user)
        );
    }

    // ========================================
    // 3. CONSULTER SON PROFIL
    // ========================================

    @Transactional(readOnly = true)
    public UserDTO getCurrentUser(String email) {

        User user = userRepository
            .findByEmail(normalizeEmail(email))

            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Utilisateur introuvable"
                )
            );

        return toDTO(user);
    }

    // ========================================
    // 4. CONSULTER TOUS LES UTILISATEURS
    // ========================================

    @Transactional(readOnly = true)
    public List<UserDTO> getAllUsers() {

        return userRepository.findAll()
            .stream()
            .map(this::toDTO)
            .toList();
    }

    // ========================================
    // 5. CONSULTER UN UTILISATEUR PAR ID
    // ========================================

    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {

        return toDTO(findUser(id));
    }

    // ========================================
    // 6. SUPPRIMER UN UTILISATEUR
    // ========================================

    public void deleteUser(Long id) {

        User user = findUser(id);

        if (user.getRole() == Role.ADMIN) {

            throw new org.springframework.web.server
                .ResponseStatusException(
                org.springframework.http.HttpStatus.FORBIDDEN,
                "La suppression d'un administrateur est interdite"
            );
        }

        userRepository.delete(user);
    }

    // ========================================
    // 7. RECHERCHER UN UTILISATEUR
    // ========================================

    private User findUser(Long id) {

        return userRepository.findById(id)

            .orElseThrow(() ->
                new ResourceNotFoundException(
                    "Utilisateur introuvable : " + id
                )
            );
    }

    // ========================================
    // 8. NORMALISER L'EMAIL
    // ========================================

    private String normalizeEmail(String email) {

        return email.trim()
            .toLowerCase(Locale.ROOT);
    }

    // ========================================
    // 9. VERIFIER LE MOT DE PASSE
    // ========================================

    private void validatePassword(String password) {

        if (password == null ||
            password.getBytes(StandardCharsets.UTF_8)
                .length > 72) {

            throw new InvalidPasswordException(
                "Le mot de passe ne doit pas depasser 72 octets"
            );
        }
    }

    // ========================================
    // 10. CONVERTIR USER EN DTO
    // ========================================

    private UserDTO toDTO(User user) {

        return new UserDTO(
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getRole()
        );
    }
}
