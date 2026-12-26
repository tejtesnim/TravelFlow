
package org.example.authservice.repository;

import org.example.authservice.entity.User;
import org.example.authservice.enums.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository
    extends JpaRepository<User, Long> {

    // Rechercher un utilisateur par email
    Optional<User> findByEmail(String email);

    // Vérifier si un email existe
    boolean existsByEmail(String email);

    // Rechercher les utilisateurs par rôle
    List<User> findByRole(Role role);

    // Compter les utilisateurs par rôle
    long countByRole(Role role);
}
