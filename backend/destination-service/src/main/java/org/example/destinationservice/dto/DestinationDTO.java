
package org.example.destinationservice.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DestinationDTO {

    private Long id;

    @NotBlank(message = "Le nom est obligatoire")
    @Size(max = 150)
    private String name;

    @NotBlank(message = "Le pays est obligatoire")
    @Size(max = 100)
    private String country;

    private String description;

    @Size(max = 500)
    private String imageUrl;
}
