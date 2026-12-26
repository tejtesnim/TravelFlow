import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Card,
  TextField,
  MenuItem,
  InputAdornment,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import {
  Plus,
  Plane,
  Route,
  CalendarDays,
  CheckCircle2,
  Search,
  RefreshCw,
  Trash2,
  Compass,
  X,
} from "lucide-react";

import { toast } from "react-toastify";

import itineraryService from "../../services/itineraryService.js";

import destinationService from "../../services/destinationService.js";

import ItineraryCard from "../../components/itineraries/ItineraryCard.jsx";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

// Composant statistique

function TravelStat({
  title,
  value,
  icon: Icon,
  color,
  background,
}) {

  return (

    <Card sx={{ p: 2.5 }}>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
        }}
      >

        <Box>

          <Typography
            color="text.secondary"
            fontSize={13}
            sx={{ mb: 1 }}
          >
            {title}
          </Typography>

          <Typography
            variant="h4"
            fontWeight={800}
            color="#0F2942"
          >
            {value}
          </Typography>

        </Box>

        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: "15px",
            backgroundColor: background,
            color: color,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={25} />
        </Box>

      </Box>

    </Card>
  );
}

export default function MyItineraries() {

  const navigate = useNavigate();

  const [itineraries, setItineraries] = useState([]);

  const [destinations, setDestinations] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [destinationError, setDestinationError] =
    useState("");

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [retry, setRetry] = useState(0);

  const [selectedItinerary, setSelectedItinerary] =
    useState(null);

  const [deleting, setDeleting] = useState(false);

  // Charger les données

  useEffect(() => {

    let active = true;

    const loadData = async () => {

      setLoading(true);
      setError("");
      setDestinationError("");

      const results = await Promise.allSettled([
        itineraryService.getMyItineraries(),
        destinationService.getAll(),
      ]);

      if (!active) return;

      const itineraryResult = results[0];
      const destinationResult = results[1];

      if (itineraryResult.status === "fulfilled") {

        setItineraries(itineraryResult.value);

      } else {

        setError(
          "Impossible de charger vos itinéraires."
        );
      }

      if (destinationResult.status === "fulfilled") {

        setDestinations(destinationResult.value);

      } else {

        setDestinationError(
          "Les informations des destinations sont temporairement indisponibles."
        );
      }

      setLoading(false);
    };

    loadData();

    return () => {
      active = false;
    };

  }, [retry]);

  // Associer chaque itinéraire à sa destination

  const destinationMap = useMemo(() => {

    return new Map(
      destinations.map((destination) => [
        Number(destination.id),
        destination,
      ])
    );

  }, [destinations]);

  // Statistiques

  const stats = {

    total: itineraries.length,

    upcoming: itineraries.filter(
      (item) =>
        getItineraryStatus(item).value === "UPCOMING"
    ).length,

    ongoing: itineraries.filter(
      (item) =>
        getItineraryStatus(item).value === "ONGOING"
    ).length,

    completed: itineraries.filter(
      (item) =>
        getItineraryStatus(item).value === "COMPLETED"
    ).length,
  };

  // Normaliser la recherche

  const normalize = (value) => {

    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  };

  // Filtrer les itinéraires

  const filteredItineraries = itineraries
    .filter((itinerary) => {

      const destination = destinationMap.get(
        Number(itinerary.destinationId)
      );

      const status = getItineraryStatus(itinerary);

      const searchableText = normalize(
        `${destination?.name || ""}
         ${destination?.country || ""}
         ${itinerary.destinationId}`
      );

      const matchesSearch =
        searchableText.includes(normalize(search));

      const matchesStatus =
        statusFilter === "ALL" ||
        status.value === statusFilter;

      return matchesSearch && matchesStatus;

    })

    .sort((a, b) => {

      return b.startDate.localeCompare(a.startDate);
    });

  // Modifier un itinéraire

  const handleEdit = (itinerary) => {

    navigate(
      `/user/itineraries/${itinerary.id}/edit`
    );
  };

  // Ouvrir la confirmation de suppression

  const handleDelete = (itinerary) => {

    setSelectedItinerary(itinerary);
  };

  // Fermer la confirmation

  const handleCloseDialog = () => {

    if (!deleting) {

      setSelectedItinerary(null);
    }
  };

  // Confirmer la suppression

  const confirmDelete = async () => {

    if (!selectedItinerary || deleting) return;

    setDeleting(true);

    try {

      await itineraryService.delete(
        selectedItinerary.id
      );

      setItineraries((previous) =>
        previous.filter(
          (item) =>
            item.id !== selectedItinerary.id
        )
      );

      toast.success(
        "Itinéraire supprimé avec succès."
      );

      setSelectedItinerary(null);

    } catch (err) {

      if (err.response?.status === 404) {

        setItineraries((previous) =>
          previous.filter(
            (item) =>
              item.id !== selectedItinerary.id
          )
        );

        setSelectedItinerary(null);

        toast.info(
          "Cet itinéraire n'existe plus."
        );

      } else {

        toast.error(
          "Impossible de supprimer cet itinéraire."
        );
      }

    } finally {

      setDeleting(false);
    }
  };

  // Réinitialiser les filtres

  const resetFilters = () => {

    setSearch("");
    setStatusFilter("ALL");
  };

  return (

    <Box>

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
            fontWeight={700}
            letterSpacing={2}
          >
            MON ESPACE VOYAGE
          </Typography>

        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: {
              xs: "flex-start",
              md: "center",
            },
            flexDirection: {
              xs: "column",
              md: "row",
            },
            gap: 3,
          }}
        >

          <Box>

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
              Mes itinéraires
            </Typography>

            <Typography
              sx={{
                color: "rgba(255,255,255,0.85)",
              }}
            >
              Retrouvez et organisez toutes vos aventures.
            </Typography>

          </Box>

          <Button
            variant="contained"
            color="secondary"
            startIcon={<Plus size={20} />}
            onClick={() =>
              navigate("/user/itineraries/create")
            }
            sx={{
              minHeight: 50,
              color: "#FFFFFF",
              fontWeight: 700,
            }}
          >
            Nouveau voyage
          </Button>

        </Box>

      </Box>

      {/* Chargement */}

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
              onClick={() => setRetry((value) => value + 1)}
            >
              Réessayer
            </Button>
          }
        >
          {error}
        </Alert>

      ) : (

        <>

          {/* Avertissement destinations */}

          {destinationError && (

            <Alert
              severity="warning"
              sx={{ mb: 3 }}
              action={
                <Button
                  color="inherit"
                  onClick={() =>
                    setRetry((value) => value + 1)
                  }
                >
                  Actualiser
                </Button>
              }
            >
              {destinationError}
            </Alert>

          )}

          {/* Statistiques */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                xl: "repeat(4, 1fr)",
              },

              gap: 2.5,
              mb: 4,
            }}
          >

            <TravelStat
              title="Total voyages"
              value={stats.total}
              icon={Route}
              color="#0F2942"
              background="#E2E8F0"
            />

            <TravelStat
              title="À venir"
              value={stats.upcoming}
              icon={CalendarDays}
              color="#0891B2"
              background="#CFFAFE"
            />

            <TravelStat
              title="En cours"
              value={stats.ongoing}
              icon={Plane}
              color="#D97706"
              background="#FEF3C7"
            />

            <TravelStat
              title="Terminés"
              value={stats.completed}
              icon={CheckCircle2}
              color="#16A34A"
              background="#DCFCE7"
            />

          </Box>

          {/* Recherche et filtres */}

          <Card sx={{ p: 2.5, mb: 3 }}>

            <Box
              sx={{
                display: "flex",

                flexDirection: {
                  xs: "column",
                  md: "row",
                },

                alignItems: {
                  md: "center",
                },

                gap: 2,
              }}
            >

              <TextField
                placeholder="Rechercher une destination..."
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }

                slotProps={{
                  htmlInput: {
                    "aria-label": "Rechercher un voyage",
                  },

                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={20} />
                      </InputAdornment>
                    ),
                  },
                }}

                sx={{ flex: 1 }}
              />

              <TextField
                select
                label="Statut"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                sx={{
                  width: {
                    xs: "100%",
                    md: 200,
                  },
                }}
              >

                <MenuItem value="ALL">
                  Tous les statuts
                </MenuItem>

                <MenuItem value="UPCOMING">
                  À venir
                </MenuItem>

                <MenuItem value="ONGOING">
                  En cours
                </MenuItem>

                <MenuItem value="COMPLETED">
                  Terminés
                </MenuItem>

              </TextField>

              <Button
                variant="outlined"
                startIcon={<X size={17} />}
                onClick={resetFilters}
                sx={{ minHeight: 54 }}
              >
                Réinitialiser
              </Button>

              <Button
                variant="outlined"
                startIcon={<RefreshCw size={17} />}
                onClick={() =>
                  setRetry((value) => value + 1)
                }
                sx={{ minHeight: 54 }}
              >
                Actualiser
              </Button>

            </Box>

          </Card>

          {/* Nombre de résultats */}

          <Typography
            color="text.secondary"
            fontSize={14}
            sx={{ mb: 3 }}
          >
            {filteredItineraries.length} itinéraire(s)
            sur {itineraries.length}
          </Typography>

          {/* Aucun résultat */}

          {filteredItineraries.length === 0 ? (

            <Card
              sx={{
                p: 6,
                textAlign: "center",
              }}
            >

              <Box
                sx={{
                  width: 85,
                  height: 85,
                  backgroundColor: "#ECFEFF",
                  borderRadius: "24px",
                  color: "#0891B2",
                  display: "grid",
                  placeItems: "center",
                  mx: "auto",
                  mb: 3,
                }}
              >
                <Plane size={40} />
              </Box>

              <Typography
                variant="h5"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                {itineraries.length === 0
                  ? "Aucun voyage planifié"
                  : "Aucun résultat trouvé"}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ mb: 3 }}
              >
                {itineraries.length === 0
                  ? "Créez votre premier itinéraire et commencez votre prochaine aventure."
                  : "Essayez de modifier vos critères de recherche."}
              </Typography>

              <Button
                variant="contained"

                startIcon={
                  itineraries.length === 0
                    ? <Plus size={19} />
                    : <RefreshCw size={19} />
                }

                onClick={
                  itineraries.length === 0
                    ? () =>
                        navigate("/user/itineraries/create")
                    : resetFilters
                }
              >
                {itineraries.length === 0
                  ? "Créer mon premier voyage"
                  : "Réinitialiser les filtres"}
              </Button>

            </Card>

          ) : (

            /* Liste des itinéraires */

            <Box
              sx={{
                display: "grid",

                gridTemplateColumns: {
                  xs: "1fr",
                  md: "repeat(2, 1fr)",
                  xl: "repeat(3, 1fr)",
                },

                gap: 3,
              }}
            >

              {filteredItineraries.map((itinerary) => (

                <ItineraryCard
                  key={itinerary.id}
                  itinerary={itinerary}

                  destination={
                    destinationMap.get(
                      Number(itinerary.destinationId)
                    )
                  }

                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  disabled={deleting}
                />

              ))}

            </Box>

          )}

        </>

      )}

      {/* Confirmation de suppression */}

      <Dialog
        open={Boolean(selectedItinerary)}
        onClose={handleCloseDialog}
        maxWidth="xs"
        fullWidth
      >

        <DialogTitle
          sx={{
            textAlign: "center",
            pt: 4,
          }}
        >

          <Box
            sx={{
              width: 65,
              height: 65,
              borderRadius: "20px",
              backgroundColor: "#FEE2E2",
              color: "#DC2626",
              display: "grid",
              placeItems: "center",
              mx: "auto",
              mb: 2,
            }}
          >
            <Trash2 size={30} />
          </Box>

          <Typography
            component="span"
            variant="h6"
            fontWeight={800}
          >
            Supprimer cet itinéraire ?
          </Typography>

        </DialogTitle>

        <DialogContent>

          <DialogContentText textAlign="center">

            Voulez-vous vraiment supprimer cet itinéraire

            {selectedItinerary && (
              <>
                {" vers "}
                <strong>
                  {destinationMap.get(
                    Number(selectedItinerary.destinationId)
                  )?.name || "cette destination"}
                </strong>
              </>
            )}

            ? Cette action est irréversible.

          </DialogContentText>

        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>

          <Button
            variant="outlined"
            fullWidth
            disabled={deleting}
            onClick={handleCloseDialog}
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            color="error"
            fullWidth
            disabled={deleting}
            onClick={confirmDelete}

            startIcon={
              deleting ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <Trash2 size={18} />
              )
            }
          >
            {deleting
              ? "Suppression..."
              : "Supprimer"}
          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  );
}