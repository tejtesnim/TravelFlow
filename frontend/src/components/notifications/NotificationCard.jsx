import {
  Box,
  Card,
  Typography,
  IconButton,
  Tooltip,
  Chip,
} from "@mui/material";

import {
  Plane,
  CheckCheck,
  Trash2,
  Clock,
} from "lucide-react";

// Formater la date et l'heure

function formatNotificationDate(value) {

  if (!value) return "Date indisponible";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date indisponible";
  }

  return date.toLocaleString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotificationCard({
  notification,
  onRead,
  onDelete,
  disabled = false,
}) {

  const isRead = notification.isRead === true;

  return (

    <Card
      sx={{
        p: { xs: 2, md: 3 },

        backgroundColor: isRead
          ? "#FFFFFF"
          : "#F0F9FF",

        border: "1px solid",

        borderColor: isRead
          ? "#E2E8F0"
          : "#BAE6FD",

        borderLeft: "4px solid",

        borderLeftColor: isRead
          ? "#E2E8F0"
          : "#0891B2",

        transition: "all 0.3s ease",

        "&:hover": {
          boxShadow:
            "0 8px 24px rgba(15,41,66,0.08)",
        },
      }}
    >

      <Box
        sx={{
          display: "flex",
          alignItems: "flex-start",
          gap: { xs: 1.5, md: 3 },
        }}
      >

        {/* Icône */}

        <Box
          sx={{
            width: { xs: 45, md: 60 },
            height: { xs: 45, md: 60 },
            flexShrink: 0,
            borderRadius: "16px",

            backgroundColor: isRead
              ? "#F1F5F9"
              : "#CFFAFE",

            color: isRead
              ? "#64748B"
              : "#0891B2",

            display: "grid",
            placeItems: "center",
          }}
        >
          <Plane size={26} />
        </Box>

        {/* Contenu */}

        <Box sx={{ flex: 1, minWidth: 0 }}>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 1.5,
              mb: 1,
            }}
          >

            <Typography
              fontWeight={800}
              color="#0F2942"
              fontSize={16}
            >
              Voyage créé avec succès
            </Typography>

            {!isRead && (

              <Chip
                label="Non lue"
                size="small"
                sx={{
                  backgroundColor: "#CFFAFE",
                  color: "#0E7490",
                  fontWeight: 700,
                }}
              />

            )}

          </Box>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              lineHeight: 1.8,
              mb: 2,
              overflowWrap: "anywhere",
            }}
          >
            {notification.message}
          </Typography>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              color: "#94A3B8",
            }}
          >

            <Clock size={15} />

            <Typography fontSize={12}>
              {formatNotificationDate(
                notification.createdAt
              )}
            </Typography>

          </Box>

        </Box>

        {/* Actions */}

        <Box
          sx={{
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: "row",
            },
            gap: 1,
          }}
        >

          {!isRead && (

            <Tooltip title="Marquer comme lue">

              <span>

                <IconButton
                  disabled={disabled}
                  onClick={() => onRead(notification)}
                  aria-label="Marquer comme lue"

                  sx={{
                    color: "#0891B2",
                    backgroundColor: "#ECFEFF",
                    borderRadius: "12px",
                  }}
                >
                  <CheckCheck size={20} />
                </IconButton>

              </span>

            </Tooltip>

          )}

          <Tooltip title="Supprimer la notification">

            <span>

              <IconButton
                disabled={disabled}
                color="error"
                onClick={() => onDelete(notification)}
                aria-label="Supprimer la notification"

                sx={{
                  backgroundColor: "#FEF2F2",
                  borderRadius: "12px",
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