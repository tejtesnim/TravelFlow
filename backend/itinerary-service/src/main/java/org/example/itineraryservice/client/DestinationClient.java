
package org.example.itineraryservice.client;

import org.example.itineraryservice.dto.DestinationDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "destination-service")
public interface DestinationClient {

    @GetMapping("/api/destinations/{id}")
    DestinationDTO getDestinationById(
        @PathVariable("id") Long id
    );
}
