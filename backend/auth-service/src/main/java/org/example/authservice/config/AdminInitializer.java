
package org.example.authservice.config;

import org.example.authservice.entity.User;
import org.example.authservice.enums.Role;
import org.example.authservice.repository.UserRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${admin.full-name:TravelFlow Admin}")
    private String adminFullName;

    @Value("${admin.email:}")
    private String adminEmail;

    @Value("${admin.password:}")
    private String adminPassword;

    public AdminInitializer(
        UserRepository userRepository,
        PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {

        if (adminEmail.isBlank() ||
            adminPassword.isBlank()) {

            System.out.println(
                "Initialisation ADMIN ignoree"
            );

            return;
        }

        String email = adminEmail.trim()
            .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmail(email)) {

            System.out.println(
                "Le compte configure existe deja"
            );

            return;
        }

        if (adminPassword.length() < 12 ||
            adminPassword.getBytes(
                StandardCharsets.UTF_8
            ).length > 72) {

            throw new IllegalStateException(
                "Mot de passe ADMIN invalide"
            );
        }

        User admin = new User();

        admin.setFullName(adminFullName);

        admin.setEmail(email);

        admin.setPassword(
            passwordEncoder.encode(adminPassword)
        );

        admin.setRole(Role.ADMIN);

        userRepository.save(admin);

        System.out.println(
            "Compte administrateur cree avec succes !"
        );
    }
}
