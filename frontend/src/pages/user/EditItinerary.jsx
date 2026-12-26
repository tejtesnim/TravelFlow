import { useEffect, useState } from "react";

import {
  useNavigate,
  useParams,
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
  Chip,
} from "@mui/material";

import {
  ArrowLeft,
  Pencil,
  MapPin,
  CalendarDays,
  Clock,
  Save,
  RefreshCw,
  Plane,
} from "lucide-react";

import { toast } from "react-toastify";

import itineraryService from "../../services/itineraryService.js";

import destinationService from "../../services/destinationService.js";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

import {
  getToday,
  formatDate,
  calculateDuration,
} from "../../utils/dateUtils.js";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

export default function EditItinerary() {

  const { id } = useParams();

  const navigate = useNavigate();

  const [itinerary, setItinerary] = useState(null);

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

  // Charger les anciennes informations

  useEffect(() => {

    let active = true;

    const loadData = async () => {

      setLoading(true);
      setLoadError("");
      setError("");
      setItinerary(null);

      try {

        const [itineraryData, destinationsData] =
          await Promise.all([
            itineraryService.getById(id),
            destinationService.getAll(),
          ]);

        if (!active) return;

        setItinerary(itineraryData);

        setDestinations(destinationsData);

        const destinationExists =
          destinationsData.some(
            (destination) =>
              Number(destination.id) ===
              Number(itineraryData.destinationId)
          );

        setFormData({
          destinationId: destinationExists
            ? String(itineraryData.destinationId)
            : "",

          startDate: itineraryData.startDate,

          endDate: itineraryData.endDate,
        });

      } catch (err) {

        if (!active) return;

        const status = err.response?.status;

        if (status === 404) {

          setLoadError(
            "Cet itinéraire n'existe pas."
          );

        } else if (status === 403) {

          setLoadError(
            "Vous n'êtes pas autorisé à modifier cet itinéraire."
          );

        } else {

          setLoadError(
            "Impossible de charger les informations du voyage."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };

  }, [id, retry]);

  // Destination sélectionnée

  const selectedDestination = destinations.find(
    (destination) =>
      String(destination.id) === formData.destinationId
  );

  // Ancienne destination

  const originalDestination = destinations.find(
    (destination) =>
      Number(destination.id) ===
      Number(itinerary?.destinationId)
  );

  // Statut de l'itinéraire

  const status = itinerary
    ? getItineraryStatus(itinerary)
    : null;

  const canEdit = status?.value === "UPCOMING";

  // Calcul de la durée

  const duration = calculateDuration(
    formData.startDate,
    formData.endDate
  );

  // Vérifier si des modifications ont été effectuées

  const hasChanges = Boolean(
    itinerary &&
    (
      String(itinerary.destinationId) !==
        formData.destinationId ||

      itinerary.startDate !== formData.startDate ||

      itinerary.endDate !== formData.endDate
    )
  );

  // Modifier les champs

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

  // Réinitialiser le formulaire

  const handleReset = () => {

    if (!itinerary) return;

    setFormData({
      destinationId: originalDestination
        ? String(itinerary.destinationId)
        : "",

      startDate: itinerary.startDate,

      endDate: itinerary.endDate,
    });

    setError("");
  };

  // Validation du formulaire

  const validateForm = () => {

    if (
      !itinerary ||
      getItineraryStatus(itinerary).value !== "UPCOMING"
    ) {

      setError(
        "Seuls les voyages à venir peuvent être modifiés."
      );

      return false;
    }

    if (!selectedDestination) {

      setError(
        "Veuillez sélectionner une destination."
      );

      return false;
    }

    if (!formData.startDate || !formData.endDate) {

      setError(
        "Veuillez renseigner les dates du voyage."
      );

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

  // Enregistrer les modifications

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (submitting || !hasChanges) return;

    setError("");

    if (!validateForm()) return;

    setSubmitting(true);

    try {

      await itineraryService.update(id, {
        destinationId: Number(formData.destinationId),
        startDate: formData.startDate,
        endDate: formData.endDate,
      });

      toast.success(
        "Votre itinéraire a été modifié avec succès !"
      );

      navigate("/user/itineraries");

    } catch (err) {

      const status = err.response?.status;

      if (status === 400) {

        setError(
          err.response?.data?.message ||
          "Veuillez vérifier les informations saisies."
        );

      } else if (status === 403) {

        setError(
          "Vous n'êtes pas autorisé à modifier cet itinéraire."
        );

      } else if (status === 404) {

        setError(
          "L'itinéraire ou la destination n'existe plus."
        );

      } else if (status === 503) {

        setError(
          "Un microservice est temporairement indisponible."
        );

      } else {

        setError(
          "Impossible de confirmer la modification. Veuillez actualiser vos itinéraires."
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
        onClick={() =>
          navigate("/user/itineraries")
        }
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

          <Pencil size={20} />

          <Typography
            fontSize={12}
            fontWeight={700}
            letterSpacing={2}
          >
            PERSONNALISEZ VOTRE VOYAGE
          </Typography>

        </Box>

        <Typography
          variant="h3"
          fontWeight={800}
          sx={{
            fontSize: {
              xs: "2rem",
              md: "2.8rem",
            },
            mb: 1,
          }}
        >
          Modifier mon itinéraire
        </Typography>

        <Typography
          sx={{
            color: "rgba(255,255,255,0.85)",
          }}
        >
          Adaptez votre voyage selon vos nouvelles envies
          et disponibilités.
        </Typography>

      </Box>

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

      ) : loadError ? (

        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              startIcon={<RefreshCw size={16} />}
              onClick={() =>
                setRetry((value) => value + 1)
              }
            >
              Réessayer
            </Button>
          }
        >
          {loadError}
        </Alert>

      ) : itinerary && (

        <>

          {/* Informations de l'ancien voyage */}

          <Card sx={{ p: 3, mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
              }}
            >

              <Box>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  ITINÉRAIRE #{itinerary.id}
                </Typography>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  color="#0F2942"
                  sx={{ mt: 1 }}
                >
                  {originalDestination?.name ||
                    `Destination #${itinerary.destinationId}`}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  Du {formatDate(itinerary.startDate)}
                  {" au "}
                  {formatDate(itinerary.endDate)}
                </Typography>

              </Box>

              <Chip
                label={status.label}
                sx={{
                  backgroundColor: status.background,
                  color: status.color,
                  fontWeight: 800,
                }}
              />

            </Box>

          </Card>

          {!canEdit && (

            <Alert severity="warning" sx={{ mb: 3 }}>
              Seuls les itinéraires à venir peuvent
              être modifiés.
            </Alert>

          )}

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
                variant="body2"
                color="text.secondary"
                sx={{ mb: 4 }}
              >
                Modifiez les informations de votre
                itinéraire.
              </Typography>

              {error && (

                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>

              )}

              {!originalDestination && (

                <Alert severity="warning" sx={{ mb: 3 }}>
                  La destination initiale n'est plus
                  disponible. Veuillez en sélectionner
                  une nouvelle.
                </Alert>

              )}

              {/* Destination */}

              <TextField
                select
                label="Destination"
                name="destinationId"
                value={formData.destinationId}
                onChange={handleChange}
                fullWidth
                required
                disabled={submitting || !canEdit}

                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <MapPin
                          size={20}
                          color="#0891B2"
                        />
                      </InputAdornment>
                    ),
                  },
                }}

                sx={{ mb: 3 }}
              >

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

              <TextField
                label="Date de départ"
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                fullWidth
                required
                disabled={submitting || !canEdit}

                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },

                  htmlInput: {
                    min: today,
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

              <TextField
                label="Date de retour"
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                fullWidth
                required
                disabled={submitting || !canEdit}

                slotProps={{
                  inputLabel: {
                    shrink: true,
                  },

                  htmlInput: {
                    min: formData.startDate || today,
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
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    backgroundColor: "#ECFEFF",
                    color: "#0E7490",
                    borderRadius: "14px",
                    p: 2.5,
                    mb: 3,
                  }}
                >

                  <Clock size={26} />

                  <Box>

                    <Typography fontSize={13}>
                      Nouvelle durée du voyage
                    </Typography>

                    <Typography
                      variant="h5"
                      fontWeight={800}
                    >
                      {duration} jour(s)
                    </Typography>

                  </Box>

                </Box>

              )}

              {/* État des modifications */}

              {hasChanges && canEdit && (

                <Alert severity="info" sx={{ mb: 3 }}>
                  Vous avez des modifications non
                  enregistrées.
                </Alert>

              )}

              <Divider sx={{ mb: 3 }} />

              {/* Actions */}

              <Box
                sx={{
                  display: "flex",
                  flexDirection: {
                    xs: "column",
                    sm: "row",
                  },
                  gap: 2,
                  mb: 2,
                }}
              >

                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<RefreshCw size={18} />}
                  onClick={handleReset}
                  disabled={
                    submitting ||
                    !hasChanges ||
                    !canEdit
                  }
                >
                  Réinitialiser
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  fullWidth

                  disabled={
                    submitting ||
                    !hasChanges ||
                    !canEdit
                  }

                  startIcon={
                    submitting ? (
                      <CircularProgress
                        size={18}
                        color="inherit"
                      />
                    ) : (
                      <Save size={19} />
                    )
                  }

                  sx={{ minHeight: 52 }}
                >
                  {submitting
                    ? "Enregistrement..."
                    : "Enregistrer"}
                </Button>

              </Box>

              <Button
                fullWidth
                disabled={submitting}
                onClick={() =>
                  navigate("/user/itineraries")
                }
              >
                Annuler
              </Button>

            </Card>

            {/* Aperçu du nouveau voyage */}

            <Card
              sx={{
                overflow: "hidden",
                position: { lg: "sticky" },
                top: 100,
              }}
            >

              <Box
                component="img"
                src={getDestinationImage(
                  selectedDestination
                )}

                alt={
                  selectedDestination?.name ||
                  "Destination"
                }

                onError={(event) => {

                  if (
                    event.currentTarget.src !==
                    new URL(
                      fallbackImage,
                      window.location.href
                    ).href
                  ) {

                    event.currentTarget.src =
                      fallbackImage;
                  }
                }}

                sx={{
                  width: "100%",
                  height: 240,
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
                  APERÇU DE VOTRE VOYAGE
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

                  <Typography variant="body2">
                    {selectedDestination?.country ||
                      "Pays non sélectionné"}
                  </Typography>

                </Box>

                <Typography
                  color="text.secondary"
                  variant="body2"
                  sx={{
                    lineHeight: 1.8,
                    mb: 3,
                  }}
                >
                  {selectedDestination?.description ||
                    "Découvrez votre prochaine destination."}
                </Typography>

                <Divider sx={{ mb: 3 }} />

                {/* Départ */}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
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

                {/* Durée */}

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 2,
                  }}
                >

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                    }}
                  >

                    <Plane
                      size={20}
                      color="#0891B2"
                    />

                    <Typography fontWeight={700}>
                      Durée totale
                    </Typography>

                  </Box>

                  <Typography
                    variant="h5"
                    fontWeight={800}
                    color="#0891B2"
                  >
                    {duration > 0
                      ? `${duration} jour(s)`
                      : "—"}
                  </Typography>

                </Box>

              </Box>

            </Card>

          </Box>

        </>

      )}

    </Box>
  );
}