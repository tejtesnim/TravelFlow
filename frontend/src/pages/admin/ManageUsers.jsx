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
  Users,
  UserRound,
  ShieldCheck,
  Search,
  Eye,
  Trash2,
  RefreshCw,
  Mail,
  Fingerprint,
  LockKeyhole,
  Route,
  Bell,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../context/AuthContext.jsx";

import authService from "../../services/authService.js";
import itineraryService from "../../services/itineraryService.js";
import notificationService from "../../services/notificationService.js";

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

function getInitials(fullName) {
  return String(fullName || "Utilisateur")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
}

// ==========================================
// COMPOSANT ROLE
// ==========================================

function RoleChip({ role }) {

  const isAdmin = role === "ADMIN";

  return (
    <Chip
      icon={
        isAdmin
          ? <ShieldCheck size={15} />
          : <UserRound size={15} />
      }
      label={
        isAdmin
          ? "Administrateur"
          : role === "USER"
            ? "Voyageur"
            : role || "Inconnu"
      }
      size="small"
      sx={{
        backgroundColor: isAdmin
          ? "#EDE9FE"
          : "#CFFAFE",
        color: isAdmin
          ? "#7C3AED"
          : "#0E7490",
        fontWeight: 700,
        "& .MuiChip-icon": {
          color: "inherit",
        },
      }}
    />
  );
}

// ==========================================
// CARTE STATISTIQUE
// ==========================================

function UserStat({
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
            borderRadius: "16px",
            backgroundColor: background,
            color: color,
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
// INFORMATION DU PROFIL
// ==========================================

function ProfileInfo({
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

export default function ManageUsers() {

  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [retry, setRetry] = useState(0);

  const [search, setSearch] = useState("");

  const [roleFilter, setRoleFilter] =
    useState("ALL");

  const [page, setPage] = useState(0);

  const [rowsPerPage, setRowsPerPage] =
    useState(5);

  const [selectedUser, setSelectedUser] =
    useState(null);

  const [profileStats, setProfileStats] =
    useState({
      itineraries: null,
      notifications: null,
    });

  const [profileLoading, setProfileLoading] =
    useState(false);

  const [profileError, setProfileError] =
    useState("");

  const [deleteTarget, setDeleteTarget] =
    useState(null);

  const [deleting, setDeleting] =
    useState(false);

  const [deleteError, setDeleteError] =
    useState("");

  // ==========================================
  // CHARGER LES UTILISATEURS
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadUsers = async () => {

      setLoading(true);
      setError("");

      try {

        const data =
          await authService.getAllUsers();

        if (!Array.isArray(data)) {
          throw new Error("Réponse API invalide");
        }

        if (active) {
          setUsers(data);
        }

      } catch (err) {

        console.error(err);

        if (active) {

          setError(
            "Impossible de charger les utilisateurs."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    };

    loadUsers();

    return () => {
      active = false;
    };

  }, [retry]);

  // ==========================================
  // STATISTIQUES DU PROFIL SELECTIONNE
  // ==========================================

  useEffect(() => {

    if (!selectedUser) return;

    let active = true;

    const loadProfileStats = async () => {

      setProfileLoading(true);
      setProfileError("");

      setProfileStats({
        itineraries: null,
        notifications: null,
      });

      const results = await Promise.allSettled([

        itineraryService.getByUserId(
          selectedUser.id
        ),

        notificationService.getByUserId(
          selectedUser.id
        ),

      ]);

      if (!active) return;

      const itineraryResult = results[0];

      const notificationResult = results[1];

      const itineraries =
        itineraryResult.status === "fulfilled" &&
        Array.isArray(itineraryResult.value)
          ? itineraryResult.value.length
          : null;

      const notifications =
        notificationResult.status === "fulfilled" &&
        Array.isArray(notificationResult.value)
          ? notificationResult.value.length
          : null;

      setProfileStats({
        itineraries,
        notifications,
      });

      if (
        itineraries === null ||
        notifications === null
      ) {

        setProfileError(
          "Certaines statistiques sont indisponibles."
        );
      }

      setProfileLoading(false);
    };

    loadProfileStats();

    return () => {
      active = false;
    };

  }, [selectedUser]);

  // ==========================================
  // STATISTIQUES GLOBALES
  // ==========================================

  const stats = {

    total: users.length,

    travelers: users.filter(
      (item) => item.role === "USER"
    ).length,

    admins: users.filter(
      (item) => item.role === "ADMIN"
    ).length,

  };

  // ==========================================
  // RECHERCHE ET FILTRAGE
  // ==========================================

  const filteredUsers = useMemo(() => {

    const query = normalize(search);

    return users

      .filter((item) => {

        const matchesSearch =
          normalize(item.fullName).includes(query) ||
          normalize(item.email).includes(query) ||
          String(item.id).includes(query);

        const matchesRole =
          roleFilter === "ALL" ||
          item.role === roleFilter;

        return matchesSearch && matchesRole;
      })

      .sort((a, b) =>
        String(a.fullName).localeCompare(
          String(b.fullName),
          "fr"
        )
      );

  }, [users, search, roleFilter]);

  const currentPage = Math.min(
    page,
    Math.max(
      0,
      Math.ceil(
        filteredUsers.length / rowsPerPage
      ) - 1
    )
  );

  const visibleUsers = filteredUsers.slice(
    currentPage * rowsPerPage,
    currentPage * rowsPerPage + rowsPerPage
  );

  // ==========================================
  // OUVRIR LE PROFIL
  // ==========================================

  const handleView = (item) => {

    setProfileStats({
      itineraries: null,
      notifications: null,
    });

    setProfileError("");
    setProfileLoading(true);

    setSelectedUser(item);
  };

  // ==========================================
  // SUPPRIMER UN UTILISATEUR
  // ==========================================

  const handleDelete = async () => {

    if (!deleteTarget || deleting) return;

    if (
      deleteTarget.role === "ADMIN" ||
      Number(deleteTarget.id) === Number(currentUser?.id)
    ) {

      setDeleteError(
        "Ce compte ne peut pas être supprimé."
      );

      return;
    }

    setDeleting(true);
    setDeleteError("");

    try {

      // Vérifier les données associées au compte.

      const [itineraries, notifications] =
        await Promise.all([

          itineraryService.getByUserId(
            deleteTarget.id
          ),

          notificationService.getByUserId(
            deleteTarget.id
          ),

        ]);

      if (
        !Array.isArray(itineraries) ||
        !Array.isArray(notifications)
      ) {

        throw new Error("Réponse API invalide");
      }

      // Eviter les données orphelines.

      if (
        itineraries.length > 0 ||
        notifications.length > 0
      ) {

        setDeleteError(
          `Suppression impossible : ce compte possède ${itineraries.length} itinéraire(s) et ${notifications.length} notification(s). Supprimez d'abord les données associées.`
        );

        return;
      }

      await authService.deleteUser(
        deleteTarget.id
      );

      setUsers((previous) =>
        previous.filter(
          (item) => item.id !== deleteTarget.id
        )
      );

      toast.success(
        "Utilisateur supprimé avec succès."
      );

      setDeleteTarget(null);

      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      if (err.response?.status === 403) {

        setDeleteError(
          "Vous ne disposez pas des permissions nécessaires."
        );

      } else if (err.response?.status === 404) {

        setDeleteError(
          "Une ressource est introuvable. Actualisez la liste."
        );

      } else {

        setDeleteError(
          "Impossible de vérifier ou de supprimer ce compte. Actualisez la liste avant de réessayer."
        );
      }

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
            ADMINISTRATION / UTILISATEURS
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
              Gestion des utilisateurs
            </Typography>

            <Typography color="#CBD5E1">
              Consultez et administrez les comptes
              de la plateforme TravelFlow.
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

        <UserStat
          title="Total utilisateurs"
          value={loading || error ? "—" : stats.total}
          icon={Users}
          color="#2563EB"
          background="#DBEAFE"
        />

        <UserStat
          title="Voyageurs"
          value={loading || error ? "—" : stats.travelers}
          icon={UserRound}
          color="#0891B2"
          background="#CFFAFE"
        />

        <UserStat
          title="Administrateurs"
          value={loading || error ? "—" : stats.admins}
          icon={ShieldCheck}
          color="#7C3AED"
          background="#EDE9FE"
        />

      </Box>

      {/* ==================== LISTE ==================== */}

      <Card>

        <Box sx={{ p: 3 }}>

          <Typography
            variant="h6"
            fontWeight={800}
            color="#0F2942"
            sx={{ mb: 0.5 }}
          >
            Liste des utilisateurs
          </Typography>

          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ mb: 3 }}
          >
            Retrouvez tous les comptes enregistrés.
          </Typography>

          {/* RECHERCHE */}

          <Box
            sx={{
              display: "flex",
              flexDirection: {
                xs: "column",
                md: "row",
              },
              gap: 2,
            }}
          >

            <TextField
              size="small"
              placeholder="Rechercher par nom, email ou ID..."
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
              sx={{ flex: 1 }}
            />

            <TextField
              select
              size="small"
              label="Rôle"
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value);
                setPage(0);
              }}
              sx={{
                width: {
                  xs: "100%",
                  md: 230,
                },
              }}
            >

              <MenuItem value="ALL">
                Tous les rôles
              </MenuItem>

              <MenuItem value="USER">
                Voyageurs
              </MenuItem>

              <MenuItem value="ADMIN">
                Administrateurs
              </MenuItem>

            </TextField>

          </Box>

          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", mt: 2 }}
          >
            {loading || error
              ? "Résultats indisponibles"
              : `${filteredUsers.length} utilisateur(s) trouvé(s)`}
          </Typography>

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

        ) : filteredUsers.length === 0 ? (

          <Box
            sx={{
              py: 8,
              textAlign: "center",
              color: "#94A3B8",
            }}
          >

            <Users size={48} />

            <Typography sx={{ mt: 2, mb: 2 }}>
              Aucun utilisateur trouvé.
            </Typography>

            <Button
              variant="outlined"
              onClick={() => {
                setSearch("");
                setRoleFilter("ALL");
                setPage(0);
              }}
            >
              Réinitialiser les filtres
            </Button>

          </Box>

        ) : (

          <>

            <TableContainer>

              <Table sx={{ minWidth: 750 }}>

                <TableHead>

                  <TableRow
                    sx={{
                      backgroundColor: "#F8FAFC",
                    }}
                  >

                    <TableCell>ID</TableCell>

                    <TableCell>
                      Utilisateur
                    </TableCell>

                    <TableCell>
                      Adresse email
                    </TableCell>

                    <TableCell>
                      Rôle
                    </TableCell>

                    <TableCell align="center">
                      Actions
                    </TableCell>

                  </TableRow>

                </TableHead>

                <TableBody>

                  {visibleUsers.map((item) => {

                    const protectedAccount =
                      item.role === "ADMIN" ||
                      Number(item.id) ===
                        Number(currentUser?.id);

                    return (

                      <TableRow
                        key={item.id}
                        hover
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
                                width: 43,
                                height: 43,
                                fontSize: 14,
                                fontWeight: 800,
                                backgroundColor:
                                  item.role === "ADMIN"
                                    ? "#EDE9FE"
                                    : "#CFFAFE",
                                color:
                                  item.role === "ADMIN"
                                    ? "#7C3AED"
                                    : "#0E7490",
                              }}
                            >
                              {getInitials(item.fullName)}
                            </Avatar>

                            <Box>

                              <Typography
                                fontSize={14}
                                fontWeight={700}
                                color="#0F2942"
                              >
                                {item.fullName}
                              </Typography>

                              {Number(item.id) ===
                                Number(currentUser?.id) && (

                                <Typography
                                  variant="caption"
                                  color="secondary"
                                >
                                  Mon compte
                                </Typography>

                              )}

                            </Box>

                          </Box>

                        </TableCell>

                        <TableCell>

                          <Typography
                            fontSize={13}
                            color="text.secondary"
                          >
                            {item.email}
                          </Typography>

                        </TableCell>

                        <TableCell>
                          <RoleChip role={item.role} />
                        </TableCell>

                        <TableCell align="center">

                          <Box
                            sx={{
                              display: "flex",
                              justifyContent: "center",
                              gap: 1,
                            }}
                          >

                            <Tooltip title="Consulter le profil">

                              <IconButton
                                aria-label="Consulter le profil"
                                onClick={() =>
                                  handleView(item)
                                }
                                sx={{
                                  backgroundColor: "#ECFEFF",
                                  color: "#0891B2",
                                }}
                              >
                                <Eye size={19} />
                              </IconButton>

                            </Tooltip>

                            <Tooltip
                              title={
                                protectedAccount
                                  ? "Compte protégé"
                                  : "Supprimer le compte"
                              }
                            >

                              <span>

                                <IconButton
                                  aria-label="Supprimer le compte"
                                  disabled={protectedAccount}
                                  onClick={() => {
                                    setDeleteError("");
                                    setDeleteTarget(item);
                                  }}
                                  sx={{
                                    backgroundColor:
                                      protectedAccount
                                        ? "#F1F5F9"
                                        : "#FEE2E2",
                                    color: "#DC2626",
                                  }}
                                >

                                  {protectedAccount
                                    ? <LockKeyhole size={18} />
                                    : <Trash2 size={18} />}

                                </IconButton>

                              </span>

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
              count={filteredUsers.length}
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

      {/* ==================== INFORMATION SECURITE ==================== */}

      <Alert
        severity="info"
        icon={<ShieldCheck size={22} />}
        sx={{
          mt: 3,
          borderRadius: "14px",
        }}
      >
        Les comptes administrateurs sont protégés.
        Les mots de passe ne sont jamais affichés
        dans cette interface.
      </Alert>

      {/* ==================== DETAILS UTILISATEUR ==================== */}

      <Dialog
        open={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        maxWidth="sm"
        fullWidth
      >

        {selectedUser && (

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

              <Avatar
                sx={{
                  width: 85,
                  height: 85,
                  mx: "auto",
                  mb: 2,
                  backgroundColor: "#CFFAFE",
                  color: "#0E7490",
                  fontSize: 30,
                  fontWeight: 800,
                  border: "4px solid rgba(255,255,255,0.3)",
                }}
              >
                {getInitials(selectedUser.fullName)}
              </Avatar>

              <Typography
                variant="h5"
                fontWeight={800}
                sx={{ mb: 1 }}
              >
                {selectedUser.fullName}
              </Typography>

              <Typography
                variant="body2"
                color="#CBD5E1"
                sx={{
                  mb: 2,
                  overflowWrap: "anywhere",
                }}
              >
                {selectedUser.email}
              </Typography>

              <RoleChip role={selectedUser.role} />

            </Box>

            <DialogContent>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Informations personnelles
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gap: 1.5,
                  mb: 3,
                }}
              >

                <ProfileInfo
                  icon={Fingerprint}
                  label="Identifiant"
                  value={`#${selectedUser.id}`}
                />

                <ProfileInfo
                  icon={UserRound}
                  label="Nom complet"
                  value={selectedUser.fullName}
                />

                <ProfileInfo
                  icon={Mail}
                  label="Adresse email"
                  value={selectedUser.email}
                />

                <ProfileInfo
                  icon={ShieldCheck}
                  label="Rôle"
                  value={
                    selectedUser.role === "ADMIN"
                      ? "Administrateur"
                      : selectedUser.role === "USER"
                        ? "Voyageur"
                        : selectedUser.role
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
                Activité du compte
              </Typography>

              {profileLoading ? (

                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "center",
                    py: 3,
                  }}
                >
                  <CircularProgress
                    size={28}
                    color="secondary"
                  />
                </Box>

              ) : (

                <>

                  {profileError && (

                    <Alert
                      severity="warning"
                      sx={{ mb: 2 }}
                    >
                      {profileError}
                    </Alert>

                  )}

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

                    <UserStat
                      title="Itinéraires"
                      value={
                        profileStats.itineraries ?? "—"
                      }
                      icon={Route}
                      color="#0891B2"
                      background="#CFFAFE"
                    />

                    <UserStat
                      title="Notifications"
                      value={
                        profileStats.notifications ?? "—"
                      }
                      icon={Bell}
                      color="#D97706"
                      background="#FEF3C7"
                    />

                  </Box>

                </>

              )}

            </DialogContent>

            <DialogActions sx={{ p: 3 }}>

              <Button
                fullWidth
                variant="outlined"
                onClick={() =>
                  setSelectedUser(null)
                }
              >
                Fermer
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
            Supprimer cet utilisateur ?
          </Typography>

        </DialogTitle>

        <DialogContent>

          <DialogContentText textAlign="center">

            Voulez-vous vraiment supprimer le compte de

            {" "}

            <strong>
              {deleteTarget?.fullName}
            </strong>

            {" "}?

            Cette action est irréversible.

          </DialogContentText>

          <Alert severity="warning" sx={{ mt: 3 }}>
            Le compte ne pourra être supprimé
            que s'il ne possède aucun itinéraire
            ni aucune notification.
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