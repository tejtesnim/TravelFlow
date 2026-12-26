
package org.example.authservice.controller;

import org.example.authservice.dto.UserDTO;
import org.example.authservice.service.AuthService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@PreAuthorize("hasRole('ADMIN')")
public class UserController {

    private final AuthService authService;

    public UserController(AuthService authService) {

        this.authService = authService;
    }

    // Consulter tous les utilisateurs
    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers() {

        return ResponseEntity.ok(
            authService.getAllUsers()
        );
    }

    // Consulter un utilisateur par ID
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(
        @PathVariable("id") Long id) {

        return ResponseEntity.ok(
            authService.getUserById(id)
        );
    }

    // Supprimer un utilisateur
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(
        @PathVariable("id") Long id) {

        authService.deleteUser(id);

        return ResponseEntity.noContent().build();
    }
}
