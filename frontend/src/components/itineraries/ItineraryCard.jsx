import {
  Card,
  Box,
  Typography,
  Chip,
  Button,
  Divider,
  IconButton,
  Tooltip,
} from "@mui/material";

import {
  MapPin,
  CalendarDays,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

import {
  formatDate,
  calculateDuration,
} from "../../utils/dateUtils.js";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

export default function ItineraryCard({
  itinerary,
  destination,
  onEdit,
  onDelete,
  disabled = false,
}) {

  const status = getItineraryStatus(itinerary);

  const duration = calculateDuration(
    itinerary.startDate,
    itinerary.endDate
  );

  return (

    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        transition: "all 0.3s ease",

        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow: "0 12px 30px rgba(15,41,66,0.12)",
        },
      }}
    >

      {/* Image */}

      <Box
        sx={{
          position: "relative",
          height: 200,
        }}
      >

        <Box
          component="img"
          src={getDestinationImage(destination)}
          alt={destination?.name || "Destination"}

          onError={(event) => {

            if (
              event.currentTarget.src !==
              new URL(
                fallbackImage,
                window.location.href
              ).href
            ) {
              event.currentTarget.src = fallbackImage;
            }
          }}

          sx={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Statut */}

        <Chip
          label={status.label}
          size="small"
          sx={{
            position: "absolute",
            top: 15,
            right: 15,
            backgroundColor: status.background,
            color: status.color,
            fontWeight: 800,
          }}
        />

      </Box>

      {/* Informations */}

      <Box
        sx={{
          p: 3,
          flexGrow: 1,
          display: "flex",
          flexDirection: "column",
        }}
      >

        <Typography
          variant="h5"
          fontWeight={800}
          color="#0F2942"
          sx={{ mb: 1 }}
        >
          {destination?.name ||
            `Destination #${itinerary.destinationId}`}
        </Typography>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "#0891B2",
            mb: 3,
          }}
        >

          <MapPin size={17} />

          <Typography variant="body2">
            {destination?.country || "Pays indisponible"}
          </Typography>

        </Box>

        <Divider sx={{ mb: 3 }} />

        {/* Départ */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 2,
          }}
        >

          <CalendarDays size={21} color="#0891B2" />

          <Box>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Date de départ
            </Typography>

            <Typography fontSize={14} fontWeight={700}>
              {formatDate(itinerary.startDate)}
            </Typography>

          </Box>

        </Box>

        {/* Retour */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            mb: 2,
          }}
        >

          <CalendarDays size={21} color="#0891B2" />

          <Box>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Date de retour
            </Typography>

            <Typography fontSize={14} fontWeight={700}>
              {formatDate(itinerary.endDate)}
            </Typography>

          </Box>

        </Box>

        {/* Durée */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 2,
            backgroundColor: "#F0FDFA",
            borderRadius: "12px",
            p: 2,
            mb: 3,
          }}
        >

          <Clock size={22} color="#0891B2" />

          <Box>

            <Typography
              variant="caption"
              color="text.secondary"
            >
              Durée du séjour
            </Typography>

            <Typography
              fontWeight={800}
              color="#0E7490"
            >
              {duration} jour(s)
            </Typography>

          </Box>

        </Box>

        <Box sx={{ flexGrow: 1 }} />

        <Divider sx={{ mb: 2 }} />

        {/* Actions */}

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >

          <Button
            variant="outlined"
            fullWidth
            startIcon={<Pencil size={17} />}

            disabled={
              disabled ||
              status.value !== "UPCOMING"
            }

            onClick={() => onEdit(itinerary)}
          >
            Modifier
          </Button>

          <Tooltip title="Supprimer cet itinéraire">

            <span>

              <IconButton
                color="error"
                disabled={disabled}
                onClick={() => onDelete(itinerary)}
                aria-label="Supprimer cet itinéraire"
                sx={{
                  backgroundColor: "#FEF2F2",
                  borderRadius: "12px",
                  width: 45,
                  height: 45,
                }}
              >
                <Trash2 size={20} />
              </IconButton>

            </span>

          </Tooltip>

        </Box>

      </Box>

    </Card>
  );
}