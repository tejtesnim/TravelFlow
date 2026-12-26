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
  Bell,
  BellOff,
  Mail,
  CheckCheck,
  Search,
  Eye,
  Trash2,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Clock,
  Route,
  Fingerprint,
} from "lucide-react";

import { toast } from "react-toastify";

import notificationService from "../../services/notificationService.js";
import authService from "../../services/authService.js";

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

function formatDate(value) {
  if (!value) return "Non disponible";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date invalide";
  }

  return date.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ==========================================
// CARTE STATISTIQUE
// ==========================================

function NotificationStat({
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
// STATUT DE NOTIFICATION
// ==========================================

function StatusChip({ isRead }) {
  return (
    <Chip
      icon={
        isRead
          ? <CheckCheck size={15} />
          : <Mail size={15} />
      }
      label={isRead ? "Lue" : "Non lue"}
      size="small"
      sx={{
        backgroundColor: isRead
          ? "#DCFCE7"
          : "#FEF3C7",
        color: isRead
          ? "#15803D"
          : "#B45309",
        fontWeight: 700,
        "& .MuiChip-icon": {
          color: "inherit",
        },
      }}
    />
  );
}

// ==========================================
// COMPOSANT INFORMATION
// ==========================================

function DetailInfo({ icon: Icon, label, value }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 2,
        p: 2,
        backgroundColor: "#F8FAFC",
        borderRadius: "12px",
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

export default function ManageNotifications() {

  const [notifications, setNotifications] =
    useState(null);

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [errors, setErrors] = useState([]);

  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] =
    useState("ALL");

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] =
    useState(5);

  const [selectedNotification, setSelectedNotification] =
    useState(null);

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  // ==========================================
  // CHARGEMENT DES DONNEES
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadData = async () => {

      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([
        notificationService.getAll(),
        authService.getAllUsers(),
      ]);

      if (!active) return;

      const failedServices = [];

      const notificationResult = results[0];
      const userResult = results[1];

      if (
        notificationResult.status === "fulfilled" &&
        Array.isArray(notificationResult.value)
      ) {
        setNotifications(notificationResult.value);
      } else {
        setNotifications(null);
        failedServices.push("Notification Service");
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
  // ASSOCIATION DES UTILISATEURS
  // ==========================================

  const userMap = useMemo(() => {
    return new Map(
      users.map((item) => [Number(item.id), item])
    );
  }, [users]);

  // ==========================================
  // STATISTIQUES
  // ==========================================

  const stats = useMemo(() => {

    if (!notifications) {
      return {
        total: "—",
        unread: "—",
        read: "—",
      };
    }

    return {
      total: notifications.length,

      unread: notifications.filter(
        (item) => item.isRead !== true
      ).length,

      read: notifications.filter(
        (item) => item.isRead === true
      ).length,
    };

  }, [notifications]);

  // ==========================================
  // RECHERCHE ET FILTRAGE
  // ==========================================

  const filteredNotifications = useMemo(() => {

    const query = normalize(search);

    return (notifications || [])
      .filter((item) => {

        const recipient = userMap.get(
          Number(item.userId)
        );

        const matchesSearch =
          normalize(item.message).includes(query) ||
          normalize(recipient?.fullName).includes(query) ||
          normalize(recipient?.email).includes(query) ||
          String(item.id).includes(query) ||
          String(item.userId).includes(query) ||
          String(item.itineraryId).includes(query);

        const matchesStatus =
          statusFilter === "ALL" ||
          (
            statusFilter === "READ" &&
            item.isRead === true
          ) ||
          (
            statusFilter === "UNREAD" &&
            item.isRead !== true
          );

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() -
          new Date(a.createdAt).getTime()
      );

  }, [notifications, userMap, search, statusFilter]);

  // ==========================================
  // PAGINATION
  // ==========================================

  const currentPage = Math.min(
    page,
    Math.max(
      0,
      Math.ceil(
        filteredNotifications.length / rowsPerPage
      ) - 1
    )
  );

  const visibleNotifications =
    filteredNotifications.slice(
      currentPage * rowsPerPage,
      currentPage * rowsPerPage + rowsPerPage
    );

  // ==========================================
  // REINITIALISER LES FILTRES
  // ==========================================

  const resetFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPage(0);
  };

  // ==========================================
  // SUPPRESSION
  // ==========================================

  const handleDelete = async () => {

    if (!deleteTarget || deleting) return;

    setDeleting(true);
    setDeleteError("");

    try {

      await notificationService.delete(
        deleteTarget.id
      );

      setNotifications((previous) =>
        (previous || []).filter(
          (item) => item.id !== deleteTarget.id
        )
      );

      toast.success(
        "Notification supprimée avec succès."
      );

      setDeleteTarget(null);
      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      if (err.response?.status === 404) {

        setNotifications((previous) =>
          (previous || []).filter(
            (item) => item.id !== deleteTarget.id
          )
        );

        setDeleteTarget(null);

        toast.info(
          "Cette notification n'existe plus."
        );

        setRetry((value) => value + 1);

      } else if (err.response?.status === 403) {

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

  const selectedRecipient = selectedNotification
    ? userMap.get(Number(selectedNotification.userId))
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
            ADMINISTRATION / NOTIFICATIONS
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
              Gestion des notifications
            </Typography>

            <Typography color="#CBD5E1">
              Supervisez les notifications générées
              automatiquement sur TravelFlow.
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
            sm: "repeat(3, 1fr)",
          },
          gap: 2.5,
          mb: 4,
        }}
      >
        <NotificationStat
          title="Total notifications"
          value={loading ? "—" : stats.total}
          icon={Bell}
          color="#7C3AED"
          background="#EDE9FE"
        />

        <NotificationStat
          title="Notifications non lues"
          value={loading ? "—" : stats.unread}
          icon={Mail}
          color="#D97706"
          background="#FEF3C7"
        />

        <NotificationStat
          title="Notifications lues"
          value={loading ? "—" : stats.read}
          icon={CheckCheck}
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
            Historique des notifications
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Retrouvez les messages envoyés aux voyageurs.
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "2fr 1fr",
              },
              gap: 2,
            }}
          >
            <TextField
              size="small"
              placeholder="Message, utilisateur ou ID..."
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

              <MenuItem value="UNREAD">
                Non lues
              </MenuItem>

              <MenuItem value="READ">
                Lues
              </MenuItem>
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
              {loading || notifications === null
                ? "Résultats indisponibles"
                : `${filteredNotifications.length} notification(s) trouvée(s)`}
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

        ) : notifications === null ? (

          <Alert severity="error" sx={{ m: 3 }}>
            Impossible de charger les notifications.
          </Alert>

        ) : filteredNotifications.length === 0 ? (

          <Box
            sx={{
              py: 8,
              textAlign: "center",
              color: "#94A3B8",
            }}
          >
            <BellOff size={48} />

            <Typography sx={{ mt: 2 }}>
              Aucune notification trouvée.
            </Typography>
          </Box>

        ) : (

          <>
            <TableContainer>
              <Table sx={{ minWidth: 1000 }}>

                <TableHead>
                  <TableRow
                    sx={{ backgroundColor: "#F8FAFC" }}
                  >
                    <TableCell>ID</TableCell>
                    <TableCell>Destinataire</TableCell>
                    <TableCell>Message</TableCell>
                    <TableCell>Itinéraire</TableCell>
                    <TableCell>Date</TableCell>
                    <TableCell>Statut</TableCell>

                    <TableCell align="center">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>

                  {visibleNotifications.map((item) => {

                    const recipient = userMap.get(
                      Number(item.userId)
                    );

                    return (
                      <TableRow
                        key={item.id}
                        hover
                        sx={{
                          backgroundColor:
                            item.isRead === true
                              ? "#FFFFFF"
                              : "#F0FDFA",
                        }}
                      >
                        <TableCell>
                          #{item.id}
                        </TableCell>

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
                                color: "#0891B2",
                              }}
                            >
                              <UserRound size={20} />
                            </Avatar>

                            <Box>
                              <Typography
                                fontSize={13}
                                fontWeight={700}
                                color="#0F2942"
                              >
                                {recipient?.fullName ||
                                  `Utilisateur #${item.userId}`}
                              </Typography>

                              <Typography
                                variant="caption"
                                color="text.secondary"
                              >
                                {recipient?.email ||
                                  "Email indisponible"}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell sx={{ maxWidth: 320 }}>
                          <Typography
                            fontSize={13}
                            sx={{
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                              overflowWrap: "anywhere",
                            }}
                          >
                            {item.message}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            icon={<Route size={14} />}
                            label={`#${item.itineraryId}`}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          <Typography fontSize={12}>
                            {formatDate(item.createdAt)}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <StatusChip
                            isRead={item.isRead === true}
                          />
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
                                  setSelectedNotification(item)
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
              count={filteredNotifications.length}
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

      {/* ==================== INFORMATION ==================== */}

      <Alert
        severity="info"
        icon={<Bell size={22} />}
        sx={{ mt: 3, borderRadius: "14px" }}
      >
        Les notifications sont générées automatiquement
        par Notification Service à la réception des
        événements RabbitMQ. Leur consultation par
        l'administrateur ne modifie pas leur statut
        de lecture.
      </Alert>

      {/* ==================== DETAILS ==================== */}

      <Dialog
        open={Boolean(selectedNotification)}
        onClose={() =>
          setSelectedNotification(null)
        }
        maxWidth="sm"
        fullWidth
      >
        {selectedNotification && (
          <>
            <Box
              sx={{
                background:
                  "linear-gradient(120deg, #0F2942, #164E63)",
                p: 4,
                color: "#FFFFFF",
                textAlign: "center",
              }}
            >
              <Box
                sx={{
                  width: 75,
                  height: 75,
                  mx: "auto",
                  mb: 2,
                  backgroundColor: "#CFFAFE",
                  color: "#0891B2",
                  borderRadius: "22px",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <Bell size={35} />
              </Box>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{ mb: 2 }}
              >
                Notification #{selectedNotification.id}
              </Typography>

              <StatusChip
                isRead={
                  selectedNotification.isRead === true
                }
              />
            </Box>

            <DialogContent>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Message
              </Typography>

              <Box
                sx={{
                  p: 3,
                  backgroundColor: "#ECFEFF",
                  borderRadius: "14px",
                  border: "1px solid #A5F3FC",
                  mb: 3,
                }}
              >
                <Typography
                  color="#164E63"
                  sx={{
                    lineHeight: 1.8,
                    overflowWrap: "anywhere",
                  }}
                >
                  {selectedNotification.message}
                </Typography>
              </Box>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Informations complémentaires
              </Typography>

              <Box sx={{ display: "grid", gap: 1.5 }}>

                <DetailInfo
                  icon={Fingerprint}
                  label="Identifiant de la notification"
                  value={`#${selectedNotification.id}`}
                />

                <DetailInfo
                  icon={UserRound}
                  label="Destinataire"
                  value={
                    selectedRecipient?.fullName ||
                    `Utilisateur #${selectedNotification.userId}`
                  }
                />

                <DetailInfo
                  icon={Mail}
                  label="Adresse email"
                  value={
                    selectedRecipient?.email ||
                    "Indisponible"
                  }
                />

                <DetailInfo
                  icon={Route}
                  label="Identifiant de l'itinéraire"
                  value={`#${selectedNotification.itineraryId}`}
                />

                <DetailInfo
                  icon={Clock}
                  label="Date de création"
                  value={formatDate(
                    selectedNotification.createdAt
                  )}
                />
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 3 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() =>
                  setSelectedNotification(null)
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
          sx={{ textAlign: "center", pt: 4 }}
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
            Supprimer cette notification ?
          </Typography>
        </DialogTitle>

        <DialogContent>

          <DialogContentText textAlign="center">
            Voulez-vous vraiment supprimer la
            notification #{deleteTarget?.id} ?
            Cette action est irréversible.
          </DialogContentText>

          <Alert severity="warning" sx={{ mt: 3 }}>
            Cette notification sera également supprimée
            de l'espace du voyageur. L'itinéraire associé
            ne sera pas supprimé.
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
            onClick={() => setDeleteTarget(null)}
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
              deleting
                ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                )
                : <Trash2 size={18} />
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