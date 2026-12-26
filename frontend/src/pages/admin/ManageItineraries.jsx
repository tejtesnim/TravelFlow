import { useEffect, useMemo, useState } from "react";

import {
  Box,
  Card,
  Typography,
  Button,
  TextField,
  MenuItem,
  InputAdornment,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Divider,
} from "@mui/material";

import {
  Route,
  Plane,
  CalendarDays,
  CheckCircle,
  Search,
  Eye,
  Trash2,
  RefreshCw,
  ShieldCheck,
  MapPin,
  UserRound,
  Clock,
  Mail,
} from "lucide-react";

import { toast } from "react-toastify";

import itineraryService from "../../services/itineraryService.js";
import destinationService from "../../services/destinationService.js";
import authService from "../../services/authService.js";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

import {
  formatDate,
  calculateDuration,
} from "../../utils/dateUtils.js";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

// ==========================================
// FONCTIONS UTILITAIRES
// ==========================================

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function getInitials(name) {
  return String(name || "Utilisateur")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// ==========================================
// CARTE STATISTIQUE
// ==========================================

function ItineraryStat({
  title,
  value,
  icon: Icon,
  color,
  background,
}) {
  return (
    <Card sx={{ p: 3 }}>

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 2,
        }}
      >

        <Box>

          <Typography
            fontSize={13}
            color="text.secondary"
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
            width: 56,
            height: 56,
            flexShrink: 0,
            borderRadius: "16px",
            backgroundColor: background,
            color,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={27} />
        </Box>

      </Box>

    </Card>
  );
}

// ==========================================
// COMPOSANT STATUT
// ==========================================

function StatusChip({ itinerary }) {

  const status = getItineraryStatus(itinerary);

  return (
    <Chip
      label={status.label}
      size="small"
      sx={{
        backgroundColor: status.background,
        color: status.color,
        fontWeight: 700,
      }}
    />
  );
}

// ==========================================
// COMPOSANT INFORMATION
// ==========================================

function DetailInfo({
  icon: Icon,
  label,
  value,
}) {
  return (

    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        p: 2,
        borderRadius: "12px",
        backgroundColor: "#F8FAFC",
        border: "1px solid #E2E8F0",
      }}
    >

      <Box
        sx={{
          width: 42,
          height: 42,
          flexShrink: 0,
          borderRadius: "12px",
          backgroundColor: "#CFFAFE",
          color: "#0891B2",
          display: "grid",
          placeItems: "center",
        }}
      >
        <Icon size={21} />
      </Box>

      <Box sx={{ minWidth: 0 }}>

        <Typography
          variant="caption"
          color="text.secondary"
        >
          {label}
        </Typography>

        <Typography
          fontWeight={700}
          color="#0F2942"
          sx={{ overflowWrap: "anywhere" }}
        >
          {value}
        </Typography>

      </Box>

    </Box>
  );
}

// ==========================================
// PAGE PRINCIPALE
// ==========================================

export default function ManageItineraries() {

  const [itineraries, setItineraries] =
    useState(null);

  const [destinations, setDestinations] =
    useState([]);

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [errors, setErrors] = useState([]);

  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [destinationFilter, setDestinationFilter] =
    useState("ALL");

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] =
    useState(5);

  const [selectedItinerary, setSelectedItinerary] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  // ==========================================
  // CHARGEMENT DES MICROSERVICES
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadData = async () => {

      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([

        itineraryService.getAll(),

        destinationService.getAll(),

        authService.getAllUsers(),

      ]);

      if (!active) return;

      const failedServices = [];

      const itineraryResult = results[0];

      const destinationResult = results[1];

      const userResult = results[2];

      if (
        itineraryResult.status === "fulfilled" &&
        Array.isArray(itineraryResult.value)
      ) {

        setItineraries(itineraryResult.value);

      } else {

        setItineraries(null);

        failedServices.push("Itinerary Service");
      }

      if (
        destinationResult.status === "fulfilled" &&
        Array.isArray(destinationResult.value)
      ) {

        setDestinations(destinationResult.value);

      } else {

        setDestinations([]);

        failedServices.push("Destination Service");
      }

      if (
        userResult.status === "fulfilled" &&
        Array.isArray(userResult.value)
      ) {

        setUsers(userResult.value);

      } else {

        setUsers([]);

        failedServices.push("Auth Service");
      }

      setErrors(failedServices);

      setLoading(false);
    };

    loadData();

    return () => {
      active = false;
    };

  }, [retry]);

  // ==========================================
  // ASSOCIATION DES DESTINATIONS
  // ==========================================

  const destinationMap = useMemo(() => {

    return new Map(
      destinations.map(
        (item) => [Number(item.id), item]
      )
    );

  }, [destinations]);

  // ==========================================
  // ASSOCIATION DES UTILISATEURS
  // ==========================================

  const userMap = useMemo(() => {

    return new Map(
      users.map(
        (item) => [Number(item.id), item]
      )
    );

  }, [users]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const stats = useMemo(() => {

    if (!itineraries) {

      return {
        total: "—",
        upcoming: "—",
        ongoing: "—",
        completed: "—",
      };
    }

    return {

      total: itineraries.length,

      upcoming: itineraries.filter(
        (item) =>
          getItineraryStatus(item).value ===
          "UPCOMING"
      ).length,

      ongoing: itineraries.filter(
        (item) =>
          getItineraryStatus(item).value ===
          "ONGOING"
      ).length,

      completed: itineraries.filter(
        (item) =>
          getItineraryStatus(item).value ===
          "COMPLETED"
      ).length,

    };

  }, [itineraries]);

  // ==========================================
  // RECHERCHE ET FILTRAGE
  // ==========================================

  const filteredItineraries = useMemo(() => {

    const query = normalize(search);

    return (itineraries || [])

      .filter((item) => {

        const destination = destinationMap.get(
          Number(item.destinationId)
        );

        const traveler = userMap.get(
          Number(item.userId)
        );

        const status =
          getItineraryStatus(item).value;

        const matchesSearch =

          String(item.id).includes(query) ||

          String(item.userId).includes(query) ||

          String(item.destinationId).includes(query) ||

          normalize(traveler?.fullName)
            .includes(query) ||

          normalize(traveler?.email)
            .includes(query) ||

          normalize(destination?.name)
            .includes(query) ||

          normalize(destination?.country)
            .includes(query);

        const matchesStatus =
          statusFilter === "ALL" ||
          status === statusFilter;

        const matchesDestination =
          destinationFilter === "ALL" ||
          String(item.destinationId) ===
            destinationFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesDestination
        );
      })

      .sort((a, b) =>
        String(b.startDate).localeCompare(
          String(a.startDate)
        )
      );

  }, [
    itineraries,
    destinationMap,
    userMap,
    search,
    statusFilter,
    destinationFilter,
  ]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const currentPage = Math.min(
    page,
    Math.max(
      0,
      Math.ceil(
        filteredItineraries.length / rowsPerPage
      ) - 1
    )
  );

  const visibleItineraries =
    filteredItineraries.slice(
      currentPage * rowsPerPage,
      currentPage * rowsPerPage + rowsPerPage
    );

  // ==========================================
  // REINITIALISATION DES FILTRES
  // ==========================================

  const resetFilters = () => {

    setSearch("");

    setStatusFilter("ALL");

    setDestinationFilter("ALL");

    setPage(0);
  };

  // ==========================================
  // SUPPRESSION D'UN ITINERAIRE
  // ==========================================

  const handleDelete = async () => {

    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {

      await itineraryService.delete(
        deleteTarget.id
      );

      setItineraries((previous) =>
        (previous || []).filter(
          (item) => item.id !== deleteTarget.id
        )
      );

      toast.success(
        "Itinéraire supprimé avec succès."
      );

      setDeleteTarget(null);

      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      const status = err.response?.status;

      if (status === 404) {

        setItineraries((previous) =>
          (previous || []).filter(
            (item) => item.id !== deleteTarget.id
          )
        );

        setDeleteTarget(null);

        toast.info(
          "Cet itinéraire n'existe plus."
        );

        setRetry((value) => value + 1);

      } else if (status === 403) {

        setDeleteError(
          "Vous ne disposez pas des permissions nécessaires."
        );

      } else {

        setDeleteError(
          "Impossible de confirmer la suppression. Actualisez la liste avant de réessayer."
        );
      }

    } finally {

      setDeleting(false);
    }
  };

  // ==========================================
  // DETAILS DE L'ITINERAIRE SELECTIONNE
  // ==========================================

  const selectedDestination = selectedItinerary

    ? destinationMap.get(
        Number(selectedItinerary.destinationId)
      )

    : null;

  const selectedTraveler = selectedItinerary

    ? userMap.get(
        Number(selectedItinerary.userId)
      )

    : null;

  // ==========================================
  // INTERFACE
  // ==========================================

  return (

    <Box>

      {/* ==================== BANNIERE ==================== */}

      <Box
        sx={{
          background:
            "linear-gradient(120deg, #0F2942, #164E63)",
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

          <ShieldCheck size={20} />

          <Typography
            fontSize={12}
            fontWeight={700}
            letterSpacing={2}
          >
            ADMINISTRATION / ITINÉRAIRES
          </Typography>

        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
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
              Gestion des itinéraires
            </Typography>

            <Typography color="#CBD5E1">
              Supervisez tous les voyages planifiés
              sur la plateforme TravelFlow.
            </Typography>

          </Box>

          <Button
            variant="contained"
            disabled={loading}
            startIcon={<RefreshCw size={18} />}
            onClick={() =>
              setRetry((value) => value + 1)
            }
            sx={{
              backgroundColor: "#FFFFFF",
              color: "#0F2942",
              "&:hover": {
                backgroundColor: "#CFFAFE",
              },
            }}
          >
            Actualiser
          </Button>

        </Box>

      </Box>

      {/* ==================== ERREURS ==================== */}

      {errors.length > 0 && (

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
              Réessayer
            </Button>
          }
        >
          Données indisponibles pour :
          {" "}
          {errors.join(", ")}.
        </Alert>

      )}

      {/* ==================== STATISTIQUES ==================== */}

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

        <ItineraryStat
          title="Total itinéraires"
          value={loading ? "—" : stats.total}
          icon={Route}
          color="#7C3AED"
          background="#EDE9FE"
        />

        <ItineraryStat
          title="Voyages à venir"
          value={loading ? "—" : stats.upcoming}
          icon={CalendarDays}
          color="#0891B2"
          background="#CFFAFE"
        />

        <ItineraryStat
          title="Voyages en cours"
          value={loading ? "—" : stats.ongoing}
          icon={Plane}
          color="#D97706"
          background="#FEF3C7"
        />

        <ItineraryStat
          title="Voyages terminés"
          value={loading ? "—" : stats.completed}
          icon={CheckCircle}
          color="#16A34A"
          background="#DCFCE7"
        />

      </Box>

      {/* ==================== TABLEAU ==================== */}

      <Card>

        <Box sx={{ p: 3 }}>

          <Typography
            variant="h6"
            fontWeight={800}
            color="#0F2942"
            sx={{ mb: 0.5 }}
          >
            Liste des itinéraires
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Consultez et gérez les voyages des utilisateurs.
          </Typography>

          {/* RECHERCHE ET FILTRES */}

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "2fr 1fr 1fr",
              },
              gap: 2,
            }}
          >

            <TextField
              size="small"
              placeholder="Voyageur, destination ou ID..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search
                        size={19}
                        color="#64748B"
                      />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              select
              size="small"
              label="Statut"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(0);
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

            <TextField
              select
              size="small"
              label="Destination"
              value={
                destinations.some(
                  (item) =>
                    String(item.id) === destinationFilter
                )
                  ? destinationFilter
                  : "ALL"
              }
              onChange={(event) => {
                setDestinationFilter(event.target.value);
                setPage(0);
              }}
            >

              <MenuItem value="ALL">
                Toutes les destinations
              </MenuItem>

              {destinations.map((item) => (

                <MenuItem
                  key={item.id}
                  value={String(item.id)}
                >
                  {item.name}
                </MenuItem>

              ))}

            </TextField>

          </Box>

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
              mt: 2,
            }}
          >

            <Typography
              variant="caption"
              color="text.secondary"
            >
              {loading || itineraries === null
                ? "Résultats indisponibles"
                : `${filteredItineraries.length} itinéraire(s) trouvé(s)`}
            </Typography>

            <Button
              size="small"
              onClick={resetFilters}
            >
              Réinitialiser les filtres
            </Button>

          </Box>

        </Box>

        <Divider />

        {/* ==================== CHARGEMENT ==================== */}

        {loading ? (

          <Box
            sx={{
              py: 8,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <CircularProgress color="secondary" />
          </Box>

        ) : itineraries === null ? (

          <Alert severity="error" sx={{ m: 3 }}>
            Impossible de charger les itinéraires.
          </Alert>

        ) : filteredItineraries.length === 0 ? (

          <Box
            sx={{
              py: 8,
              textAlign: "center",
              color: "#94A3B8",
            }}
          >

            <Route size={48} />

            <Typography sx={{ mt: 2 }}>
              Aucun itinéraire trouvé.
            </Typography>

          </Box>

        ) : (

          <>

            <TableContainer>

              <Table sx={{ minWidth: 1050 }}>

                <TableHead>

                  <TableRow
                    sx={{
                      backgroundColor: "#F8FAFC",
                    }}
                  >

                    <TableCell>ID</TableCell>

                    <TableCell>Voyageur</TableCell>

                    <TableCell>Destination</TableCell>

                    <TableCell>Départ</TableCell>

                    <TableCell>Retour</TableCell>

                    <TableCell>Durée</TableCell>

                    <TableCell>Statut</TableCell>

                    <TableCell align="center">
                      Actions
                    </TableCell>

                  </TableRow>

                </TableHead>

                <TableBody>

                  {visibleItineraries.map((item) => {

                    const traveler = userMap.get(
                      Number(item.userId)
                    );

                    const destination =
                      destinationMap.get(
                        Number(item.destinationId)
                      );

                    const duration =
                      calculateDuration(
                        item.startDate,
                        item.endDate
                      );

                    return (

                      <TableRow key={item.id} hover>

                        <TableCell>
                          #{item.id}
                        </TableCell>

                        {/* VOYAGEUR */}

                        <TableCell>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                            }}
                          >

                            <Avatar
                              sx={{
                                width: 40,
                                height: 40,
                                backgroundColor: "#CFFAFE",
                                color: "#0E7490",
                                fontSize: 13,
                                fontWeight: 800,
                              }}
                            >
                              {getInitials(
                                traveler?.fullName
                              )}
                            </Avatar>

                            <Box>

                              <Typography
                                fontSize={13}
                                fontWeight={700}
                                color="#0F2942"
                              >
                                {traveler?.fullName ||
                                  `Utilisateur #${item.userId}`}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {traveler?.email ||
                                  "Email indisponible"}
                              </Typography>

                            </Box>

                          </Box>

                        </TableCell>

                        {/* DESTINATION */}

                        <TableCell>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1.5,
                            }}
                          >

                            <Box
                              component="img"
                              src={getDestinationImage(
                                destination
                              )}
                              alt={
                                destination?.name ||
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
                                width: 55,
                                height: 45,
                                borderRadius: "9px",
                                objectFit: "cover",
                              }}
                            />

                            <Box>

                              <Typography
                                fontSize={13}
                                fontWeight={700}
                              >
                                {destination?.name ||
                                  `Destination #${item.destinationId}`}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {destination?.country ||
                                  "Pays indisponible"}
                              </Typography>

                            </Box>

                          </Box>

                        </TableCell>

                        {/* DATES */}

                        <TableCell>
                          {formatDate(item.startDate)}
                        </TableCell>

                        <TableCell>
                          {formatDate(item.endDate)}
                        </TableCell>

                        <TableCell>

                          <Chip
                            icon={<Clock size={14} />}
                            label={`${duration} jour(s)`}
                            size="small"
                            variant="outlined"
                          />

                        </TableCell>

                        <TableCell>
                          <StatusChip itinerary={item} />
                        </TableCell>

                        {/* ACTIONS */}

                        <TableCell align="center">

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >

                            <Tooltip title="Consulter">

                              <IconButton
                                aria-label="Consulter"
                                onClick={() =>
                                  setSelectedItinerary(item)
                                }
                                sx={{
                                  backgroundColor: "#ECFEFF",
                                  color: "#0891B2",
                                }}
                              >
                                <Eye size={18} />
                              </IconButton>

                            </Tooltip>

                            <Tooltip title="Supprimer">

                              <IconButton
                                aria-label="Supprimer"
                                onClick={() => {
                                  setDeleteError("");
                                  setDeleteTarget(item);
                                }}
                                sx={{
                                  backgroundColor: "#FEE2E2",
                                  color: "#DC2626",
                                }}
                              >
                                <Trash2 size={18} />
                              </IconButton>

                            </Tooltip>

                          </Box>

                        </TableCell>

                      </TableRow>
                    );
                  })}

                </TableBody>

              </Table>

            </TableContainer>

            <TablePagination
              component="div"
              count={filteredItineraries.length}
              page={currentPage}
              rowsPerPage={rowsPerPage}
              rowsPerPageOptions={[5, 10, 25]}
              labelRowsPerPage="Lignes par page :"
              labelDisplayedRows={({ from, to, count }) =>
                `${from}–${to} sur ${count}`
              }
              onPageChange={(_, newPage) =>
                setPage(newPage)
              }
              onRowsPerPageChange={(event) => {
                setRowsPerPage(
                  Number(event.target.value)
                );
                setPage(0);
              }}
            />

          </>

        )}

      </Card>

      {/* ==================== DETAILS ==================== */}

      <Dialog
        open={Boolean(selectedItinerary)}
        onClose={() =>
          setSelectedItinerary(null)
        }
        maxWidth="sm"
        fullWidth
      >

        {selectedItinerary && (

          <>

            <Box
              sx={{
                height: 230,
                position: "relative",
                overflow: "hidden",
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
                  height: "100%",
                  objectFit: "cover",
                }}
              />

              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(transparent, rgba(15,41,66,0.9))",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "flex-end",
                  p: 3,
                  color: "#FFFFFF",
                }}
              >

                <Typography
                  variant="caption"
                  sx={{ color: "#67E8F9", mb: 1 }}
                >
                  ITINÉRAIRE #{selectedItinerary.id}
                </Typography>

                <Typography
                  variant="h4"
                  fontWeight={800}
                >
                  {selectedDestination?.name ||
                    `Destination #${selectedItinerary.destinationId}`}
                </Typography>

                <Typography color="#CBD5E1">
                  {selectedDestination?.country ||
                    "Pays indisponible"}
                </Typography>

              </Box>

            </Box>

            <DialogContent>

              <Box sx={{ mb: 3 }}>
                <StatusChip
                  itinerary={selectedItinerary}
                />
              </Box>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Informations du voyageur
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gap: 1.5,
                  mb: 3,
                }}
              >

                <DetailInfo
                  icon={UserRound}
                  label="Nom complet"
                  value={
                    selectedTraveler?.fullName ||
                    `Utilisateur #${selectedItinerary.userId}`
                  }
                />

                <DetailInfo
                  icon={Mail}
                  label="Adresse email"
                  value={
                    selectedTraveler?.email ||
                    "Indisponible"
                  }
                />

              </Box>

              <Divider sx={{ mb: 3 }} />

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Informations du voyage
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                  },
                  gap: 1.5,
                }}
              >

                <DetailInfo
                  icon={MapPin}
                  label="Destination"
                  value={
                    selectedDestination?.name ||
                    `#${selectedItinerary.destinationId}`
                  }
                />

                <DetailInfo
                  icon={Clock}
                  label="Durée"
                  value={
                    `${calculateDuration(
                      selectedItinerary.startDate,
                      selectedItinerary.endDate
                    )} jour(s)`
                  }
                />

                <DetailInfo
                  icon={CalendarDays}
                  label="Date de départ"
                  value={formatDate(
                    selectedItinerary.startDate
                  )}
                />

                <DetailInfo
                  icon={CalendarDays}
                  label="Date de retour"
                  value={formatDate(
                    selectedItinerary.endDate
                  )}
                />

              </Box>

            </DialogContent>

            <DialogActions sx={{ p: 3 }}>

              <Button
                fullWidth
                variant="outlined"
                onClick={() =>
                  setSelectedItinerary(null)
                }
              >
                Fermer
              </Button>

            </DialogActions>

          </>

        )}

      </Dialog>

      {/* ==================== SUPPRESSION ==================== */}

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) {
            setDeleteTarget(null);
          }
        }}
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
              mx: "auto",
              mb: 2,
              borderRadius: "20px",
              backgroundColor: "#FEE2E2",
              color: "#DC2626",
              display: "grid",
              placeItems: "center",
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

            Voulez-vous vraiment supprimer
            l'itinéraire #{deleteTarget?.id} ?

            Cette action est irréversible.

          </DialogContentText>

          <Alert severity="warning" sx={{ mt: 3 }}>
            Les notifications déjà générées pour
            ce voyage seront conservées dans
            l'historique.
          </Alert>

          {deleteError && (

            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteError}
            </Alert>

          )}

        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>

          <Button
            fullWidth
            variant="outlined"
            disabled={deleting}
            onClick={() =>
              setDeleteTarget(null)
            }
          >
            Annuler
          </Button>

          <Button
            fullWidth
            variant="contained"
            color="error"
            disabled={deleting}
            onClick={handleDelete}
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