import { useEffect, useState } from "react";

import {
  useParams,
  useNavigate,
} from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Card,
  Chip,
  Alert,
  CircularProgress,
  Divider,
} from "@mui/material";

import {
  ArrowLeft,
  ArrowRight,
  MapPin,
  Globe,
  Plane,
  CalendarDays,
  Compass,
  Route,
  RefreshCw,
} from "lucide-react";

import destinationService from "../../services/destinationService.js";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

export default function DestinationDetails() {

  const { id } = useParams();
  const navigate = useNavigate();

  const [destination, setDestination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Récupérer la destination depuis le backend

  useEffect(() => {

    let active = true;

    const loadDestination = async () => {

      setLoading(true);
      setError("");
      setDestination(null);

      try {

        const data =
          await destinationService.getById(id);

        if (active) {
          setDestination(data);
        }

      } catch (err) {

        if (!active) return;

        if (err.response?.status === 404) {

          setError("Cette destination n'existe pas.");

        } else {

          setError(
            "Impossible de charger cette destination."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    };

    loadDestination();

    return () => {
      active = false;
    };

  }, [id, retry]);

  // Planifier un voyage avec destination présélectionnée

  const handlePlanTrip = () => {

    navigate(
      `/user/itineraries/create?destinationId=${destination.id}`
    );
  };

  return (

    <Box>

      {/* Retour au catalogue */}

      <Button
        startIcon={<ArrowLeft size={19} />}
        onClick={() =>
          navigate("/user/destinations")
        }
        sx={{
          mb: 3,
          color: "#0891B2",
          fontWeight: 700,
        }}
      >
        Retour aux destinations
      </Button>

      {loading ? (

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 10,
          }}
        >
          <CircularProgress color="secondary" />
        </Box>

      ) : error ? (

        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              startIcon={<RefreshCw size={16} />}
              onClick={() =>
                setRetry((previous) => previous + 1)
              }
            >
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>

      ) : destination && (

        <>

          {/* Grande image de couverture */}

          <Box
            sx={{
              position: "relative",
              height: {
                xs: 320,
                md: 420,
              },
              borderRadius: "24px",
              overflow: "hidden",
              mb: 4,
              backgroundColor: "#0F2942",
            }}
          >

            <Box
              component="img"
              src={getDestinationImage(destination)}
              alt={destination.name}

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

            {/* Dégradé sur l'image */}

            <Box
              sx={{
                position: "absolute",
                inset: 0,

                background: `
                  linear-gradient(
                    0deg,
                    rgba(8,28,48,0.90),
                    rgba(8,28,48,0.05)
                  )
                `,
              }}
            />

            {/* Informations de couverture */}

            <Box
              sx={{
                position: "absolute",
                bottom: 0,
                left: 0,
                p: { xs: 3, md: 5 },
                color: "#FFFFFF",
              }}
            >

              <Chip
                icon={
                  <MapPin
                    size={16}
                    color="#FFFFFF"
                  />
                }
                label={destination.country}
                sx={{
                  backgroundColor:
                    "rgba(255,255,255,0.20)",
                  backdropFilter: "blur(10px)",
                  color: "#FFFFFF",
                  fontWeight: 600,
                  mb: 2,
                }}
              />

              <Typography
                variant="h2"
                sx={{
                  fontWeight: 800,
                  fontSize: {
                    xs: "2.4rem",
                    md: "3.8rem",
                  },
                  mb: 1,
                }}
              >
                {destination.name}
              </Typography>

              <Typography
                sx={{
                  color: "rgba(255,255,255,0.85)",
                  fontSize: {
                    xs: 14,
                    md: 17,
                  },
                }}
              >
                Votre prochaine aventure commence ici.
              </Typography>

            </Box>

          </Box>

          {/* Contenu principal */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "1fr",
                lg: "2fr 1fr",
              },

              gap: 3,
              alignItems: "start",
            }}
          >

            {/* Description de la destination */}

            <Card sx={{ p: { xs: 3, md: 4 } }}>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 3,
                }}
              >

                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: "14px",
                    backgroundColor: "#CFFAFE",
                    color: "#0891B2",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <Compass size={25} />
                </Box>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  color="#0F2942"
                >
                  À propos de la destination
                </Typography>

              </Box>

              <Typography
                color="text.secondary"
                sx={{
                  lineHeight: 2,
                  whiteSpace: "pre-line",
                  fontSize: 15,
                  mb: 4,
                }}
              >
                {destination.description ||
                  "Découvrez cette destination et préparez votre prochain voyage avec TravelFlow."}
              </Typography>

              <Divider sx={{ mb: 3 }} />

              <Typography
                variant="h6"
                fontWeight={700}
                color="#0F2942"
                sx={{ mb: 3 }}
              >
                Informations générales
              </Typography>

              <Box
                sx={{
                  display: "grid",

                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },

                  gap: 2,
                }}
              >

                {/* Pays */}

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    backgroundColor: "#F8FAFC",
                    borderRadius: "14px",
                    p: 2,
                  }}
                >

                  <Box
                    sx={{
                      width: 45,
                      height: 45,
                      borderRadius: "12px",
                      backgroundColor: "#CFFAFE",
                      color: "#0891B2",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Globe size={23} />
                  </Box>

                  <Box>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Pays
                    </Typography>

                    <Typography fontWeight={700}>
                      {destination.country}
                    </Typography>

                  </Box>

                </Box>

                {/* Destination */}

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    backgroundColor: "#F8FAFC",
                    borderRadius: "14px",
                    p: 2,
                  }}
                >

                  <Box
                    sx={{
                      width: 45,
                      height: 45,
                      borderRadius: "12px",
                      backgroundColor: "#DBEAFE",
                      color: "#2563EB",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <MapPin size={23} />
                  </Box>

                  <Box>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                    >
                      Destination
                    </Typography>

                    <Typography fontWeight={700}>
                      {destination.name}
                    </Typography>

                  </Box>

                </Box>

              </Box>

            </Card>

            {/* Carte de planification */}

            <Card
              sx={{
                p: 3,
                position: {
                  lg: "sticky",
                },
                top: 100,
              }}
            >

              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: "18px",
                  backgroundColor: "#CFFAFE",
                  color: "#0891B2",
                  display: "grid",
                  placeItems: "center",
                  mb: 3,
                }}
              >
                <Plane size={32} />
              </Box>

              <Typography
                variant="h5"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Prêt à voyager ?
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  lineHeight: 1.8,
                  mb: 3,
                }}
              >
                Organisez votre voyage à {destination.name}
                et créez un itinéraire personnalisé
                selon vos disponibilités.
              </Typography>

              <Divider sx={{ mb: 3 }} />

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 2,
                }}
              >

                <MapPin size={20} color="#0891B2" />

                <Typography fontSize={14}>
                  Destination présélectionnée
                </Typography>

              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 2,
                }}
              >

                <CalendarDays
                  size={20}
                  color="#0891B2"
                />

                <Typography fontSize={14}>
                  Choix des dates de voyage
                </Typography>

              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.5,
                  mb: 4,
                }}
              >

                <Route size={20} color="#0891B2" />

                <Typography fontSize={14}>
                  Itinéraire personnalisé
                </Typography>

              </Box>

              <Button
                variant="contained"
                fullWidth
                startIcon={<Plane size={19} />}
                endIcon={<ArrowRight size={18} />}
                onClick={handlePlanTrip}
                sx={{
                  minHeight: 54,
                  fontWeight: 700,
                }}
              >
                Planifier mon voyage
              </Button>

              <Typography
                variant="caption"
                color="text.secondary"
                textAlign="center"
                sx={{
                  display: "block",
                  mt: 2,
                }}
              >
                Planifiez librement votre voyage.
              </Typography>

            </Card>

          </Box>

        </>

      )}

    </Box>
  );
}