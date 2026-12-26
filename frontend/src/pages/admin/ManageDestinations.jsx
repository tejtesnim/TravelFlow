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
  Globe,
  MapPin,
  Image as ImageIcon,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  RefreshCw,
  X,
  Save,
  ShieldCheck,
} from "lucide-react";

import { toast } from "react-toastify";

import destinationService from "../../services/destinationService.js";

import itineraryService from "../../services/itineraryService.js";

import {
  getDestinationImage,
  fallbackImage,
} from "../../utils/destinationImages.js";

// ==========================================
// CONFIGURATION
// ==========================================

const EMPTY_FORM = {
  name: "",
  country: "",
  description: "",
  imageUrl: "",
};

function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function isValidImageUrl(value) {
  if (!value.trim()) return true;

  if (value.startsWith("/images/")) return true;

  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
}

// ==========================================
// CARTE STATISTIQUE
// ==========================================

function DestinationStat({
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
          alignItems: "center",
          justifyContent: "space-between",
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
            width: 55,
            height: 55,
            borderRadius: "16px",
            backgroundColor: background,
            color,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={26} />
        </Box>
      </Box>
    </Card>
  );
}

// ==========================================
// PAGE PRINCIPALE
// ==========================================

export default function ManageDestinations() {

  const [destinations, setDestinations] =
    useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");

  const [countryFilter, setCountryFilter] =
    useState("ALL");

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] =
    useState(5);

  const [formOpen, setFormOpen] =
    useState(false);

  const [editingDestination, setEditingDestination] =
    useState(null);

  const [formData, setFormData] =
    useState({ ...EMPTY_FORM });

  const [formErrors, setFormErrors] =
    useState({});

  const [formError, setFormError] =
    useState("");

  const [saving, setSaving] = useState(false);

  const [selectedDestination, setSelectedDestination] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  // ==========================================
  // CHARGEMENT DES DESTINATIONS
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadDestinations = async () => {

      setLoading(true);
      setError("");

      try {

        const data = await destinationService.getAll();

        if (!Array.isArray(data)) {
          throw new Error("Réponse API invalide");
        }

        if (active) {
          setDestinations(data);
        }

      } catch (err) {

        console.error(err);

        if (active) {
          setError(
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

  }, [retry]);

  // ==========================================
  // LISTE DES PAYS
  // ==========================================

  const countries = useMemo(() => {

    return [
      ...new Set(
        destinations
          .map((item) => item.country)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b, "fr"));

  }, [destinations]);

  // ==========================================
  // RECHERCHE ET FILTRAGE
  // ==========================================

  const filteredDestinations = useMemo(() => {

    const query = normalize(search);

    return destinations
      .filter((item) => {

        const matchesSearch =
          normalize(item.name).includes(query) ||
          normalize(item.country).includes(query) ||
          normalize(item.description).includes(query);

        const matchesCountry =
          countryFilter === "ALL" ||
          item.country === countryFilter;

        return matchesSearch && matchesCountry;
      })
      .sort((a, b) =>
        String(a.name).localeCompare(
          String(b.name),
          "fr"
        )
      );

  }, [destinations, search, countryFilter]);

  const currentPage = Math.min(
    page,
    Math.max(
      0,
      Math.ceil(
        filteredDestinations.length / rowsPerPage
      ) - 1
    )
  );

  const visibleDestinations =
    filteredDestinations.slice(
      currentPage * rowsPerPage,
      currentPage * rowsPerPage + rowsPerPage
    );

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const stats = {
    total: destinations.length,
    countries: countries.length,
    images: destinations.filter(
      (item) => Boolean(item.imageUrl?.trim())
    ).length,
  };

  // ==========================================
  // OUVRIR LE FORMULAIRE D'AJOUT
  // ==========================================

  const handleAdd = () => {

    setEditingDestination(null);

    setFormData({ ...EMPTY_FORM });

    setFormErrors({});
    setFormError("");

    setFormOpen(true);
  };

  // ==========================================
  // OUVRIR LE FORMULAIRE DE MODIFICATION
  // ==========================================

  const handleEdit = (destination) => {

    setEditingDestination(destination);

    setFormData({
      name: destination.name || "",
      country: destination.country || "",
      description: destination.description || "",
      imageUrl: destination.imageUrl || "",
    });

    setFormErrors({});
    setFormError("");

    setFormOpen(true);
  };

  // ==========================================
  // FERMER LE FORMULAIRE
  // ==========================================

  const handleCloseForm = () => {

    if (saving) return;

    setFormOpen(false);

    setEditingDestination(null);

    setFormData({ ...EMPTY_FORM });

    setFormErrors({});
    setFormError("");
  };

  // ==========================================
  // MODIFICATION DES CHAMPS
  // ==========================================

  const handleChange = (event) => {

    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFormErrors((previous) => ({
      ...previous,
      [name]: "",
    }));

    setFormError("");
  };

  // ==========================================
  // VALIDATION
  // ==========================================

  const validateForm = () => {

    const errors = {};

    if (!formData.name.trim()) {
      errors.name =
        "Le nom de la destination est obligatoire.";
    } else if (formData.name.trim().length > 150) {
      errors.name =
        "Le nom ne doit pas dépasser 150 caractères.";
    }

    if (!formData.country.trim()) {
      errors.country =
        "Le pays est obligatoire.";
    } else if (formData.country.trim().length > 100) {
      errors.country =
        "Le pays ne doit pas dépasser 100 caractères.";
    }

    if (formData.description.length > 5000) {
      errors.description =
        "Maximum 5000 caractères.";
    }

    if (formData.imageUrl.trim().length > 500) {
      errors.imageUrl =
        "Maximum 500 caractères.";
    } else if (
      !isValidImageUrl(formData.imageUrl.trim())
    ) {
      errors.imageUrl =
        "Saisissez une URL HTTP/HTTPS ou un chemin /images/.";
    }

    setFormErrors(errors);

    return Object.keys(errors).length === 0;
  };

  // ==========================================
  // AJOUT ET MODIFICATION
  // ==========================================

  const handleSubmit = async (event) => {

    event.preventDefault();

    if (saving || !validateForm()) return;

    setSaving(true);
    setFormError("");

    const payload = {
      name: formData.name.trim(),
      country: formData.country.trim(),
      description: formData.description.trim(),
      imageUrl: formData.imageUrl.trim() || null,
    };

    try {

      if (editingDestination) {

        const updated =
          await destinationService.update(
            editingDestination.id,
            payload
          );

        setDestinations((previous) =>
          previous.map((item) =>
            item.id === editingDestination.id
              ? updated
              : item
          )
        );

        toast.success(
          "Destination modifiée avec succès."
        );

      } else {

        const created =
          await destinationService.create(payload);

        setDestinations((previous) => [
          ...previous,
          created,
        ]);

        setSearch("");
        setCountryFilter("ALL");
        setPage(0);

        toast.success(
          "Destination ajoutée avec succès."
        );
      }

      setFormOpen(false);
      setEditingDestination(null);
      setFormData({ ...EMPTY_FORM });

      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      const status = err.response?.status;

      if (status === 400) {

        setFormError(
          "Veuillez vérifier les informations saisies."
        );

      } else if (status === 403) {

        setFormError(
          "Vous ne disposez pas des permissions nécessaires."
        );

      } else if (status === 404) {

        setFormError(
          "Cette destination n'existe plus."
        );

      } else if (status === 409) {

        setFormError(
          "Une destination similaire existe déjà."
        );

      } else if (!err.response) {

        setFormError(
          "Connexion interrompue. Actualisez la liste avant de réessayer."
        );

      } else {

        setFormError(
          "Une erreur est survenue lors de l'enregistrement."
        );
      }

    } finally {

      setSaving(false);
    }
  };

  // ==========================================
  // SUPPRESSION
  // ==========================================

  const handleDelete = async () => {

    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {

      // Vérifier les itinéraires associés
      // avant de supprimer la destination.

      const associatedItineraries =
        await itineraryService.getByDestinationId(
          deleteTarget.id
        );

      if (!Array.isArray(associatedItineraries)) {
        throw new Error("Réponse API invalide");
      }

      if (associatedItineraries.length > 0) {

        setDeleteError(
          `Suppression impossible : ${associatedItineraries.length} itinéraire(s) utilisent cette destination.`
        );

        return;
      }

      await destinationService.delete(
        deleteTarget.id
      );

      setDestinations((previous) =>
        previous.filter(
          (item) => item.id !== deleteTarget.id
        )
      );

      toast.success(
        "Destination supprimée avec succès."
      );

      setDeleteTarget(null);

      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      setDeleteError(
        "Impossible de vérifier ou de supprimer cette destination. Actualisez la liste avant de réessayer."
      );

    } finally {

      setDeleting(false);
    }
  };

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
            ADMINISTRATION / DESTINATIONS
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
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
              Gestion des destinations
            </Typography>

            <Typography color="#CBD5E1">
              Administrez le catalogue de destinations
              proposé aux voyageurs.
            </Typography>

          </Box>

          <Button
            variant="contained"
            startIcon={<Plus size={20} />}
            onClick={handleAdd}
            sx={{
              backgroundColor: "#0891B2",
              color: "#FFFFFF",
              "&:hover": {
                backgroundColor: "#0E7490",
              },
            }}
          >
            Nouvelle destination
          </Button>

        </Box>

      </Box>

      {/* ==================== STATISTIQUES ==================== */}

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(3, 1fr)",
          },
          gap: 2.5,
          mb: 4,
        }}
      >

        <DestinationStat
          title="Total destinations"
          value={loading || error ? "—" : stats.total}
          icon={Globe}
          color="#0891B2"
          background="#CFFAFE"
        />

        <DestinationStat
          title="Pays disponibles"
          value={loading || error ? "—" : stats.countries}
          icon={MapPin}
          color="#2563EB"
          background="#DBEAFE"
        />

        <DestinationStat
          title="Images personnalisées"
          value={loading || error ? "—" : stats.images}
          icon={ImageIcon}
          color="#7C3AED"
          background="#EDE9FE"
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
            Catalogue des destinations
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Consultez et gérez toutes les destinations.
          </Typography>

          {/* Recherche et filtres */}

          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "column",
                md: "row",
              },
              gap: 2,
              alignItems: {
                xs: "stretch",
                md: "center",
              },
            }}
          >

            <TextField
              placeholder="Rechercher une destination..."
              value={search}
              size="small"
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
              sx={{ flex: 1 }}
            />

            <TextField
              select
              size="small"
              label="Pays"
              value={countryFilter}
              onChange={(event) => {
                setCountryFilter(event.target.value);
                setPage(0);
              }}
              sx={{
                width: {
                  xs: "100%",
                  md: 220,
                },
              }}
            >

              <MenuItem value="ALL">
                Tous les pays
              </MenuItem>

              {countries.map((country) => (
                <MenuItem
                  key={country}
                  value={country}
                >
                  {country}
                </MenuItem>
              ))}

            </TextField>

            <Button
              variant="outlined"
              disabled={loading}
              startIcon={<RefreshCw size={17} />}
              onClick={() =>
                setRetry((value) => value + 1)
              }
            >
              Actualiser
            </Button>

          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 2 }}
          >
            {filteredDestinations.length} destination(s)
            trouvée(s)
          </Typography>

        </Box>

        <Divider />

        {/* Chargement */}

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

        ) : error ? (

          <Alert
            severity="error"
            sx={{ m: 3 }}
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
            {error}
          </Alert>

        ) : filteredDestinations.length === 0 ? (

          <Box
            sx={{
              py: 8,
              textAlign: "center",
              color: "#94A3B8",
            }}
          >

            <Globe size={48} />

            <Typography sx={{ mt: 2, mb: 2 }}>
              Aucune destination trouvée.
            </Typography>

            <Button
              variant="outlined"
              onClick={() => {
                setSearch("");
                setCountryFilter("ALL");
                setPage(0);
              }}
            >
              Réinitialiser les filtres
            </Button>

          </Box>

        ) : (

          <>

            <TableContainer>

              <Table sx={{ minWidth: 850 }}>

                <TableHead>

                  <TableRow
                    sx={{
                      backgroundColor: "#F8FAFC",
                    }}
                  >
                    <TableCell>ID</TableCell>
                    <TableCell>Destination</TableCell>
                    <TableCell>Pays</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell align="center">
                      Actions
                    </TableCell>
                  </TableRow>

                </TableHead>

                <TableBody>

                  {visibleDestinations.map((item) => (

                    <TableRow key={item.id} hover>

                      <TableCell>
                        #{item.id}
                      </TableCell>

                      <TableCell>

                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >

                          <Box
                            component="img"
                            src={getDestinationImage(item)}
                            alt={item.name}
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
                              width: 70,
                              height: 55,
                              borderRadius: "10px",
                              objectFit: "cover",
                            }}
                          />

                          <Typography
                            fontSize={14}
                            fontWeight={700}
                            color="#0F2942"
                          >
                            {item.name}
                          </Typography>

                        </Box>

                      </TableCell>

                      <TableCell>

                        <Chip
                          icon={<MapPin size={15} />}
                          label={item.country}
                          size="small"
                          sx={{
                            backgroundColor: "#ECFEFF",
                            color: "#0E7490",
                            fontWeight: 600,
                            "& .MuiChip-icon": {
                              color: "#0891B2",
                            },
                          }}
                        />

                      </TableCell>

                      <TableCell>

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{
                            maxWidth: 250,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.description ||
                            "Aucune description"}
                        </Typography>

                      </TableCell>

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
                                setSelectedDestination(item)
                              }
                              sx={{
                                backgroundColor: "#F1F5F9",
                                color: "#475569",
                              }}
                            >
                              <Eye size={18} />
                            </IconButton>

                          </Tooltip>

                          <Tooltip title="Modifier">

                            <IconButton
                              aria-label="Modifier"
                              onClick={() =>
                                handleEdit(item)
                              }
                              sx={{
                                backgroundColor: "#ECFEFF",
                                color: "#0891B2",
                              }}
                            >
                              <Pencil size={18} />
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

                  ))}

                </TableBody>

              </Table>

            </TableContainer>

            <TablePagination
              component="div"
              count={filteredDestinations.length}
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

      {/* ==================== FORMULAIRE AJOUT / MODIFICATION ==================== */}

      <Dialog
        open={formOpen}
        onClose={handleCloseForm}
        maxWidth="sm"
        fullWidth
      >

        <Box
          component="form"
          onSubmit={handleSubmit}
          noValidate
        >

          <DialogTitle>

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
                  variant="h6"
                  fontWeight={800}
                  color="#0F2942"
                >
                  {editingDestination
                    ? "Modifier la destination"
                    : "Nouvelle destination"}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Renseignez les informations nécessaires.
                </Typography>

              </Box>

              <IconButton
                aria-label="Fermer"
                onClick={handleCloseForm}
                disabled={saving}
              >
                <X size={22} />
              </IconButton>

            </Box>

          </DialogTitle>

          <Divider />

          <DialogContent>

            {formError && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {formError}
              </Alert>
            )}

            <Box
              component="img"
              src={
                isValidImageUrl(formData.imageUrl.trim())
                  ? getDestinationImage({
                      name: formData.name,
                      imageUrl: formData.imageUrl.trim(),
                    })
                  : fallbackImage
              }
              alt="Aperçu de la destination"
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
                height: 190,
                objectFit: "cover",
                borderRadius: "16px",
                mb: 3,
              }}
            />

            <TextField
              fullWidth
              required
              label="Nom de la destination"
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={Boolean(formErrors.name)}
              helperText={formErrors.name}
              disabled={saving}
              slotProps={{
                htmlInput: {
                  maxLength: 150,
                },
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              required
              label="Pays"
              name="country"
              value={formData.country}
              onChange={handleChange}
              error={Boolean(formErrors.country)}
              helperText={formErrors.country}
              disabled={saving}
              slotProps={{
                htmlInput: {
                  maxLength: 100,
                },
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              multiline
              rows={4}
              label="Description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              error={Boolean(formErrors.description)}
              helperText={
                formErrors.description ||
                `${formData.description.length}/5000`
              }
              disabled={saving}
              slotProps={{
                htmlInput: {
                  maxLength: 5000,
                },
              }}
              sx={{ mb: 3 }}
            />

            <TextField
              fullWidth
              label="URL de l'image"
              name="imageUrl"
              placeholder="https://exemple.com/image.jpg"
              value={formData.imageUrl}
              onChange={handleChange}
              error={Boolean(formErrors.imageUrl)}
              helperText={
                formErrors.imageUrl ||
                "Facultatif : une image par défaut sera utilisée."
              }
              disabled={saving}
              slotProps={{
                htmlInput: {
                  maxLength: 500,
                },
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <ImageIcon size={18} />
                    </InputAdornment>
                  ),
                },
              }}
            />

          </DialogContent>

          <Divider />

          <DialogActions sx={{ p: 3, gap: 1 }}>

            <Button
              variant="outlined"
              disabled={saving}
              onClick={handleCloseForm}
            >
              Annuler
            </Button>

            <Button
              type="submit"
              variant="contained"
              color="secondary"
              disabled={saving}
              startIcon={
                saving ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <Save size={18} />
                )
              }
            >
              {saving
                ? "Enregistrement..."
                : editingDestination
                  ? "Enregistrer"
                  : "Ajouter la destination"}
            </Button>

          </DialogActions>

        </Box>

      </Dialog>

      {/* ==================== DETAILS ==================== */}

      <Dialog
        open={Boolean(selectedDestination)}
        onClose={() =>
          setSelectedDestination(null)
        }
        maxWidth="sm"
        fullWidth
      >

        {selectedDestination && (

          <>

            <Box
              component="img"
              src={getDestinationImage(
                selectedDestination
              )}
              alt={selectedDestination.name}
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
                height: 250,
                objectFit: "cover",
              }}
            />

            <DialogContent>

              <Typography
                variant="h4"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                {selectedDestination.name}
              </Typography>

              <Chip
                icon={<MapPin size={17} />}
                label={selectedDestination.country}
                color="secondary"
                variant="outlined"
                sx={{ mb: 3 }}
              />

              <Typography
                variant="body1"
                color="text.secondary"
                sx={{
                  lineHeight: 1.9,
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {selectedDestination.description ||
                  "Aucune description disponible."}
              </Typography>

              <Divider sx={{ my: 3 }} />

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Identifiant : #{selectedDestination.id}
              </Typography>

            </DialogContent>

            <DialogActions sx={{ p: 3 }}>

              <Button
                variant="outlined"
                onClick={() =>
                  setSelectedDestination(null)
                }
              >
                Fermer
              </Button>

              <Button
                variant="contained"
                color="secondary"
                startIcon={<Pencil size={17} />}
                onClick={() => {

                  const destination =
                    selectedDestination;

                  setSelectedDestination(null);

                  handleEdit(destination);
                }}
              >
                Modifier
              </Button>

            </DialogActions>

          </>

        )}

      </Dialog>

      {/* ==================== CONFIRMATION SUPPRESSION ==================== */}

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
            Supprimer la destination ?
          </Typography>

        </DialogTitle>

        <DialogContent>

<DialogContentText sx={{ textAlign: "center" }}>
            Voulez-vous vraiment supprimer la destination

            {" "}

            <strong>
              {deleteTarget?.name}
            </strong>

            {" "}?

            Cette action est irréversible.

          </DialogContentText>

          {deleteError && (

            <Alert severity="error" sx={{ mt: 3 }}>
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
            startIcon={
              deleting ? (
                <CircularProgress
                  size={17}
                  color="inherit"
                />
              ) : (
                <Trash2 size={17} />
              )
            }
            onClick={handleDelete}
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