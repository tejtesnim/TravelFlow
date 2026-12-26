import { useEffect, useState } from "react";

import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Card,
  TextField,
  MenuItem,
  Alert,
  CircularProgress,
  Divider,
  InputAdornment,
} from "@mui/material";

import {
  ArrowLeft,
  Plane,
  MapPin,
  CalendarDays,
  Clock,
  Bell,
  RefreshCw,
  Compass,
} from "lucide-react";

import { toast } from "react-toastify";

import destinationService from "../../services/destinationService.js";

import itineraryService from "../../services/itineraryService.js";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

import {
  getToday,
  formatDate,
  calculateDuration,
} from "../../utils/dateUtils.js";

export default function CreateItinerary() {

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const preselectedId =
    searchParams.get("destinationId") || "";

  const [destinations, setDestinations] = useState([]);

  const [formData, setFormData] = useState({
    destinationId: "",
    startDate: "",
    endDate: "",
  });

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [loadError, setLoadError] = useState("");

  const [retry, setRetry] = useState(0);

  const today = getToday();

  // Charger les destinations

  useEffect(() => {

    let active = true;

    const loadDestinations = async () => {

      setLoading(true);
      setLoadError("");

      try {

        const data = await destinationService.getAll();

        if (!active) return;

        setDestinations(data);

        const exists = data.some(
          (destination) =>
            String(destination.id) === preselectedId
        );

        setFormData((previous) => ({
          ...previous,
          destinationId: exists ? preselectedId : "",
        }));

      } catch (err) {

        if (active) {

          console.error(err);

          setLoadError(
            "Impossible de charger les destinations."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    };

    loadDestinations();

    return () => {
      active = false;
    };

  }, [preselectedId, retry]);

  // Destination sélectionnée

  const selectedDestination = destinations.find(
    (destination) =>
      String(destination.id) === formData.destinationId
  );

  // Durée du voyage

  const duration = calculateDuration(
    formData.startDate,
    formData.endDate
  );

  // Modifier les champs du formulaire

  const handleChange = (event) => {

    const { name, value } = event.target;

    setError("");

    setFormData((previous) => {

      const updated = {
        ...previous,
        [name]: value,
      };

      if (
        name === "startDate" &&
        updated.endDate &&
        updated.endDate < value
      ) {
        updated.endDate = "";
      }

      return updated;
    });
  };

  // Validation du formulaire

  const validateForm = () => {

    if (!selectedDestination) {

      setError("Veuillez sélectionner une destination.");

      return false;
    }

    if (!formData.startDate) {

      setError("Veuillez sélectionner la date de départ.");

      return false;
    }

    if (!formData.endDate) {

      setError("Veuillez sélectionner la date de retour.");

      return false;
    }

    if (formData.startDate < getToday()) {

      setError(
        "La date de départ ne peut pas être dans le passé."
      );

      return false;
    }

    if (formData.endDate < formData.startDate) {

      setError(
        "La date de retour doit être supérieure ou égale à la date de départ."
      );

      return false;
    }

    return true;
  };

  // Enregistrer l'itinéraire

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!validateForm()) {
      return;
    }

    setSubmitting(true);

    try {

      await itineraryService.create({
        destinationId: Number(formData.destinationId),
        startDate: formData.startDate,
        endDate: formData.endDate,
      });

      toast.success(
        "Votre itinéraire a été créé avec succès !"
      );

      navigate("/user/itineraries");

    } catch (err) {

      console.error(err);

      const status = err.response?.status;

      const message = err.response?.data?.message;

      if (status === 400) {

        setError(
          message || "Veuillez vérifier les informations saisies."
        );

      } else if (status === 404) {

        setError(
          "La destination sélectionnée n'existe plus."
        );

      } else if (status === 403) {

        setError(
          "Vous n'êtes pas autorisé à effectuer cette opération."
        );

      } else if (status === 503) {

        setError(
          "Un microservice est indisponible. Réessayez plus tard."
        );

      } else {

        setError(
          "Impossible de confirmer la création. Vérifiez vos itinéraires avant de réessayer."
        );
      }

    } finally {

      setSubmitting(false);
    }
  };

  return (

    <Box>

      {/* Bouton retour */}

      <Button
        startIcon={<ArrowLeft size={19} />}
        onClick={() => navigate("/user/itineraries")}
        disabled={submitting}
        sx={{
          mb: 3,
          color: "#0891B2",
          fontWeight: 700,
        }}
      >
        Retour aux itinéraires
      </Button>

      {/* Bannière */}

      <Box
        sx={{
          background: `
            linear-gradient(
              120deg,
              #0F2942,
              #164E63
            )
          `,
          borderRadius: "24px",
          color: "#FFFFFF",
          p: { xs: 3, md: 5 },
          mb: 4,
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "#67E8F9",
            mb: 2,
          }}
        >

          <Compass size={20} />

          <Typography
            fontSize={12}
            letterSpacing={2}
            fontWeight={700}
          >
            VOTRE PROCHAINE AVENTURE
          </Typography>

        </Box>

        <Typography
          variant="h3"
          sx={{
            fontWeight: 800,
            fontSize: {
              xs: "2rem",
              md: "2.8rem",
            },
            mb: 1,
          }}
        >
          Planifier un voyage
        </Typography>

        <Typography
          sx={{
            color: "rgba(255,255,255,0.85)",
          }}
        >
          Choisissez votre destination et vos dates
          pour créer votre itinéraire personnalisé.
        </Typography>

      </Box>

      {loading ? (

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 8,
          }}
        >
          <CircularProgress color="secondary" />
        </Box>

      ) : loadError ? (

        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              startIcon={<RefreshCw size={16} />}
              onClick={() => setRetry((value) => value + 1)}
            >
              Réessayer
            </Button>
          }
        >
          {loadError}
        </Alert>

      ) : (

        <Box
          sx={{
            display: "grid",

            gridTemplateColumns: {
              xs: "1fr",
              lg: "1.4fr 1fr",
            },

            gap: 3,
            alignItems: "start",
          }}
        >

          {/* Formulaire */}

          <Card
            component="form"
            onSubmit={handleSubmit}
            sx={{ p: { xs: 3, md: 4 } }}
          >

            <Typography
              variant="h5"
              fontWeight={800}
              color="#0F2942"
              sx={{ mb: 1 }}
            >
              Informations du voyage
            </Typography>

            <Typography
              color="text.secondary"
              variant="body2"
              sx={{ mb: 4 }}
            >
              Renseignez les informations nécessaires
              à votre prochain voyage.
            </Typography>

            {error && (

              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>

            )}

            {destinations.length === 0 && (

              <Alert severity="warning" sx={{ mb: 3 }}>
                Aucune destination disponible.
              </Alert>

            )}

            {/* Destination */}

            <Typography
              fontWeight={700}
              fontSize={14}
              sx={{ mb: 1 }}
            >
              Destination
            </Typography>

            <TextField
              select
              name="destinationId"
              value={formData.destinationId}
              onChange={handleChange}
              fullWidth
              required
              disabled={submitting}

              slotProps={{
                select: {
                  displayEmpty: true,
                  inputProps: {
                    "aria-label": "Destination",
                  },
                },

                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <MapPin size={20} color="#0891B2" />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 3 }}
            >

              <MenuItem value="" disabled>
                Sélectionner une destination
              </MenuItem>

              {destinations.map((destination) => (

                <MenuItem
                  key={destination.id}
                  value={String(destination.id)}
                >
                  {destination.name} — {destination.country}
                </MenuItem>

              ))}

            </TextField>

            {/* Date de départ */}

            <Typography
              fontWeight={700}
              fontSize={14}
              sx={{ mb: 1 }}
            >
              Date de départ
            </Typography>

            <TextField
              type="date"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              fullWidth
              required
              disabled={submitting}

              slotProps={{
                htmlInput: {
                  min: today,
                  "aria-label": "Date de départ",
                },

                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarDays
                        size={20}
                        color="#0891B2"
                      />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 3 }}
            />

            {/* Date de retour */}

            <Typography
              fontWeight={700}
              fontSize={14}
              sx={{ mb: 1 }}
            >
              Date de retour
            </Typography>

            <TextField
              type="date"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              fullWidth
              required
              disabled={submitting}

              slotProps={{
                htmlInput: {
                  min: formData.startDate || today,
                  "aria-label": "Date de retour",
                },

                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <CalendarDays
                        size={20}
                        color="#0891B2"
                      />
                    </InputAdornment>
                  ),
                },
              }}

              sx={{ mb: 3 }}
            />

            {/* Durée */}

            {duration > 0 && (

              <Box
                sx={{
                  backgroundColor: "#ECFEFF",
                  borderRadius: "14px",
                  p: 2,
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  mb: 3,
                  color: "#0E7490",
                }}
              >

                <Clock size={24} />

                <Box>

                  <Typography
                    fontSize={13}
                    fontWeight={600}
                  >
                    Durée de votre voyage
                  </Typography>

                  <Typography
                    variant="h6"
                    fontWeight={800}
                  >
                    {duration} jour(s)
                  </Typography>

                </Box>

              </Box>

            )}

            <Divider sx={{ mb: 3 }} />

            {/* Information notification */}

            <Alert
              severity="info"
              icon={<Bell size={20} />}
              sx={{ mb: 3 }}
            >
              Une notification de confirmation sera générée
              après la création de votre itinéraire.
            </Alert>

            {/* Boutons */}

            <Box
              sx={{
                display: "flex",
                gap: 2,
                flexDirection: {
                  xs: "column",
                  sm: "row",
                },
              }}
            >

              <Button
                variant="outlined"
                fullWidth
                disabled={submitting}
                onClick={() =>
                  navigate("/user/itineraries")
                }
              >
                Annuler
              </Button>

              <Button
                type="submit"
                variant="contained"
                fullWidth

                disabled={
                  submitting ||
                  destinations.length === 0
                }

                startIcon={
                  submitting ? (
                    <CircularProgress
                      size={19}
                      color="inherit"
                    />
                  ) : (
                    <Plane size={20} />
                  )
                }

                sx={{ minHeight: 52 }}
              >
                {submitting
                  ? "Création en cours..."
                  : "Créer mon itinéraire"}
              </Button>

            </Box>

          </Card>

          {/* Récapitulatif du voyage */}

          <Card
            sx={{
              overflow: "hidden",
              position: { lg: "sticky" },
              top: 100,
            }}
          >

            <Box
              component="img"

              src={
                getDestinationImage(selectedDestination)
              }

              alt={
                selectedDestination?.name ||
                "Destination de voyage"
              }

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
                height: 230,
                objectFit: "cover",
                display: "block",
              }}
            />

            <Box sx={{ p: 3 }}>

              <Typography
                fontSize={11}
                fontWeight={800}
                letterSpacing={1.5}
                color="#0891B2"
                sx={{ mb: 2 }}
              >
                RÉCAPITULATIF DU VOYAGE
              </Typography>

              <Typography
                variant="h4"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 1 }}
              >
                {selectedDestination?.name ||
                  "Votre destination"}
              </Typography>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  color: "#64748B",
                  mb: 3,
                }}
              >

                <MapPin size={18} />

                <Typography fontSize={14}>
                  {selectedDestination?.country ||
                    "Aucun pays sélectionné"}
                </Typography>

              </Box>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  lineHeight: 1.8,
                  mb: 3,
                }}
              >
                {selectedDestination?.description ||
                  "Sélectionnez une destination pour découvrir les détails de votre prochain voyage."}
              </Typography>

              <Divider sx={{ mb: 3 }} />

              {/* Départ */}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  mb: 2,
                }}
              >

                <Typography color="text.secondary">
                  Départ
                </Typography>

                <Typography fontWeight={700}>
                  {formatDate(formData.startDate)}
                </Typography>

              </Box>

              {/* Retour */}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 2,
                  mb: 3,
                }}
              >

                <Typography color="text.secondary">
                  Retour
                </Typography>

                <Typography fontWeight={700}>
                  {formatDate(formData.endDate)}
                </Typography>

              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* Durée totale */}

              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >

                <Typography fontWeight={700}>
                  Durée du séjour
                </Typography>

                <Typography
                  variant="h5"
                  color="#0891B2"
                  fontWeight={800}
                >
                  {duration > 0
                    ? `${duration} jour(s)`
                    : "—"}
                </Typography>

              </Box>

            </Box>

          </Card>

        </Box>

      )}

    </Box>
  );
}