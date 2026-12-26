
package org.example.authservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegisterRequest {

    @NotBlank(message = "Le nom complet est obligatoire")
    @Size(min = 3, max = 150)
    private String fullName;

    @NotBlank(message = "L'email est obligatoire")
    @Email(message = "Adresse email invalide")
    @Size(max = 150)
    private String email;

    @NotBlank(message = "Le mot de passe est obligatoire")
    @Size(min = 8, max = 72,
        message = "Le mot de passe doit contenir entre 8 et 72 caractères")
    private String password;

    public RegisterRequest() {
    }

    public RegisterRequest(
        String fullName,
        String email,
        String password) {

        this.fullName = fullName;
        this.email = email;
        this.password = password;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }
}
