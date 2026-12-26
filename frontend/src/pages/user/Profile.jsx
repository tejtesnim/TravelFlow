import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  Typography,
  Avatar,
  Button,
  Chip,
  Divider,
  TextField,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import {
  UserRound,
  Mail,
  ShieldCheck,
  Fingerprint,
  Plane,
  Route,
  CalendarDays,
  CheckCircle2,
  Bell,
  LogOut,
  RefreshCw,
  LockKeyhole,
  ArrowRight,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../../context/AuthContext.jsx";

import itineraryService from "../../services/itineraryService.js";

import notificationService from "../../services/notificationService.js";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

// ==========================================
// COMPOSANT STATISTIQUE
// ==========================================

function ProfileStat({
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
            color: color,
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
// PAGE PROFILE
// ==========================================

export default function Profile() {

  const navigate = useNavigate();

  const {
    user,
    logout,
    refreshProfile,
  } = useAuth();

  const [itineraries, setItineraries] =
    useState(null);

  const [unreadCount, setUnreadCount] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  const [logoutDialog, setLogoutDialog] =
    useState(false);

  // ==========================================
  // INITIALLES DE L'UTILISATEUR
  // ==========================================

  const initials =
    user?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  // ==========================================
  // CHARGEMENT DES STATISTIQUES
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadStatistics = async () => {

      setLoading(true);
      setError("");

      const results = await Promise.allSettled([

        itineraryService.getMyItineraries(),

        notificationService.getUnreadCount(),

      ]);

      if (!active) return;

      if (results[0].status === "fulfilled") {

        setItineraries(results[0].value);

      } else {

        setItineraries(null);
      }

      if (results[1].status === "fulfilled") {

        setUnreadCount(results[1].value);

      } else {

        setUnreadCount(null);
      }

      if (
        results.some(
          (result) => result.status === "rejected"
        )
      ) {

        setError(
          "Certaines statistiques sont temporairement indisponibles."
        );
      }

      setLoading(false);
    };

    loadStatistics();

    return () => {
      active = false;
    };

  }, [retry]);

  // ==========================================
  // CALCUL DES STATISTIQUES
  // ==========================================

  const stats = {

    total: itineraries?.length ?? "—",

    upcoming: itineraries
      ? itineraries.filter(
          (item) =>
            getItineraryStatus(item).value ===
            "UPCOMING"
        ).length
      : "—",

    completed: itineraries
      ? itineraries.filter(
          (item) =>
            getItineraryStatus(item).value ===
            "COMPLETED"
        ).length
      : "—",

    unread: unreadCount ?? "—",
  };

  // ==========================================
  // ACTUALISER LE PROFIL
  // ==========================================

  const handleRefresh = async () => {

    if (refreshing) return;

    setRefreshing(true);

    try {

      await refreshProfile();

      setRetry((value) => value + 1);

      toast.success(
        "Informations du profil actualisées."
      );

    } catch (err) {

      console.error(err);

      toast.error(
        "Impossible d'actualiser votre profil."
      );

    } finally {

      setRefreshing(false);
    }
  };

  // ==========================================
  // DECONNEXION
  // ==========================================

  const handleLogout = () => {

    setLogoutDialog(false);

    logout();

    toast.success(
      "Vous êtes déconnecté avec succès."
    );

    navigate("/login", {
      replace: true,
    });
  };

  return (

    <Box>

      {/* ==================== BANNIERE ==================== */}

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

          <UserRound size={20} />

          <Typography
            fontSize={12}
            fontWeight={700}
            letterSpacing={2}
          >
            MON ESPACE PERSONNEL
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
          Mon profil
        </Typography>

        <Typography
          sx={{
            color: "rgba(255,255,255,0.85)",
          }}
        >
          Retrouvez vos informations personnelles
          et votre activité sur TravelFlow.
        </Typography>

      </Box>

      {/* ==================== IDENTITE ==================== */}

      <Card
        sx={{
          overflow: "hidden",
          mb: 4,
        }}
      >

        <Box
          sx={{
            height: 130,
            background: `
              linear-gradient(
                120deg,
                #0F2942,
                #0891B2,
                #22D3EE
              )
            `,
          }}
        />

        <Box
          sx={{
            px: { xs: 3, md: 4 },
            pb: 4,
          }}
        >

          <Box
            sx={{
              display: "flex",

              flexDirection: {
                xs: "column",
                sm: "row",
              },

              alignItems: {
                xs: "flex-start",
                sm: "flex-end",
              },

              gap: 3,
              mt: -6,
              mb: 3,
            }}
          >

            <Avatar
              sx={{
                width: 115,
                height: 115,
                border: "6px solid #FFFFFF",
                backgroundColor: "#CFFAFE",
                color: "#0E7490",
                fontSize: 38,
                fontWeight: 800,
                boxShadow:
                  "0 8px 25px rgba(15,41,66,0.12)",
              }}
            >
              {initials}
            </Avatar>

            <Box sx={{ flex: 1, pb: 1 }}>

              <Typography
                variant="h4"
                fontWeight={800}
                color="#0F2942"
                sx={{
                  overflowWrap: "anywhere",
                }}
              >
                {user?.fullName || "Utilisateur"}
              </Typography>

              <Typography
                color="text.secondary"
                sx={{
                  mt: 0.5,
                  overflowWrap: "anywhere",
                }}
              >
                {user?.email}
              </Typography>

            </Box>

            <Chip
              icon={<ShieldCheck size={17} />}
              label={
                user?.role === "ADMIN"
                  ? "Administrateur"
                  : "Voyageur"
              }

              sx={{
                backgroundColor: "#DCFCE7",
                color: "#15803D",
                fontWeight: 700,
                mb: 1,

                "& .MuiChip-icon": {
                  color: "#15803D",
                },
              }}
            />

          </Box>

          <Divider sx={{ mb: 3 }} />

          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 2,
            }}
          >

            <Box>

              <Typography
                fontWeight={700}
                color="#0F2942"
              >
                Bienvenue dans votre espace personnel
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Consultez votre activité et gérez votre session.
              </Typography>

            </Box>

            <Button
              variant="outlined"
              color="secondary"
              disabled={refreshing}

              startIcon={
                refreshing ? (
                  <CircularProgress
                    size={18}
                    color="inherit"
                  />
                ) : (
                  <RefreshCw size={18} />
                )
              }

              onClick={handleRefresh}
            >
              {refreshing
                ? "Actualisation..."
                : "Actualiser mon profil"}
            </Button>

          </Box>

        </Box>

      </Card>

      {/* ==================== STATISTIQUES ==================== */}

      <Typography
        variant="h5"
        fontWeight={800}
        color="#0F2942"
        sx={{ mb: 3 }}
      >
        Mon activité
      </Typography>

      {error && (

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
          {error}
        </Alert>

      )}

      {loading ? (

        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            py: 5,
          }}
        >
          <CircularProgress color="secondary" />
        </Box>

      ) : (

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

          <ProfileStat
            title="Total voyages"
            value={stats.total}
            icon={Route}
            color="#0F2942"
            background="#E2E8F0"
          />

          <ProfileStat
            title="Voyages à venir"
            value={stats.upcoming}
            icon={CalendarDays}
            color="#0891B2"
            background="#CFFAFE"
          />

          <ProfileStat
            title="Voyages terminés"
            value={stats.completed}
            icon={CheckCircle2}
            color="#16A34A"
            background="#DCFCE7"
          />

          <ProfileStat
            title="Notifications non lues"
            value={stats.unread}
            icon={Bell}
            color="#D97706"
            background="#FEF3C7"
          />

        </Box>

      )}

      {/* ==================== INFORMATIONS ==================== */}

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "1fr",
            lg: "1.4fr 1fr",
          },

          gap: 3,
          alignItems: "start",
          mb: 4,
        }}
      >

        {/* Informations personnelles */}

        <Card sx={{ p: { xs: 3, md: 4 } }}>

          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 2,
              mb: 3,
            }}
          >

            <Box
              sx={{
                width: 50,
                height: 50,
                borderRadius: "14px",
                backgroundColor: "#ECFEFF",
                color: "#0891B2",
                display: "grid",
                placeItems: "center",
              }}
            >
              <UserRound size={25} />
            </Box>

            <Box>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
              >
                Informations personnelles
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"
              >
                Informations de votre compte
              </Typography>

            </Box>

          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* Nom complet */}

          <Box sx={{ mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1,
                color: "#64748B",
              }}
            >

              <UserRound size={17} />

              <Typography fontSize={13}>
                Nom complet
              </Typography>

            </Box>

            <TextField
              fullWidth
              value={user?.fullName || ""}

              slotProps={{
                input: {
                  readOnly: true,
                },
                htmlInput: {
                  "aria-label": "Nom complet",
                },
              }}
            />

          </Box>

          {/* Email */}

          <Box sx={{ mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1,
                color: "#64748B",
              }}
            >

              <Mail size={17} />

              <Typography fontSize={13}>
                Adresse email
              </Typography>

            </Box>

            <TextField
              fullWidth
              value={user?.email || ""}

              slotProps={{
                input: {
                  readOnly: true,
                },
                htmlInput: {
                  "aria-label": "Adresse email",
                },
              }}
            />

          </Box>

          {/* Identifiant */}

          <Box sx={{ mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1,
                color: "#64748B",
              }}
            >

              <Fingerprint size={17} />

              <Typography fontSize={13}>
                Identifiant utilisateur
              </Typography>

            </Box>

            <TextField
              fullWidth
              value={user?.id ?? ""}

              slotProps={{
                input: {
                  readOnly: true,
                },
                htmlInput: {
                  "aria-label": "Identifiant utilisateur",
                },
              }}
            />

          </Box>

          {/* Role */}

          <Box sx={{ mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                mb: 1,
                color: "#64748B",
              }}
            >

              <ShieldCheck size={17} />

              <Typography fontSize={13}>
                Rôle du compte
              </Typography>

            </Box>

            <TextField
              fullWidth
              value={user?.role || ""}

              slotProps={{
                input: {
                  readOnly: true,
                },
                htmlInput: {
                  "aria-label": "Rôle du compte",
                },
              }}
            />

          </Box>

          <Alert severity="info">
            Vos informations personnelles sont
            actuellement disponibles en consultation.
          </Alert>

        </Card>

        {/* ==================== SECURITE ==================== */}

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 3,
          }}
        >

          <Card sx={{ p: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                mb: 3,
              }}
            >

              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: "14px",
                  backgroundColor: "#DCFCE7",
                  color: "#16A34A",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <LockKeyhole size={25} />
              </Box>

              <Box>

                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="#0F2942"
                >
                  Sécurité du compte
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  Authentification et accès
                </Typography>

              </Box>

            </Box>

            <Divider sx={{ mb: 3 }} />

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                mb: 3,
              }}
            >

              <Typography
                fontSize={14}
                fontWeight={600}
              >
                Authentification
              </Typography>

              <Chip
                label="JWT"
                size="small"
                color="success"
                variant="outlined"
              />

            </Box>

            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
                mb: 3,
              }}
            >

              <Typography
                fontSize={14}
                fontWeight={600}
              >
                Session actuelle
              </Typography>

              <Chip
                label="Connecté"
                size="small"

                sx={{
                  backgroundColor: "#DCFCE7",
                  color: "#15803D",
                  fontWeight: 700,
                }}
              />

            </Box>

            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ lineHeight: 1.8 }}
            >
              Votre accès aux fonctionnalités de
              TravelFlow est contrôlé par votre rôle
              et votre jeton d'authentification.
            </Typography>

            <Divider sx={{ my: 3 }} />

            <Button
              fullWidth
              variant="outlined"
              color="error"
              startIcon={<LogOut size={19} />}

              onClick={() =>
                setLogoutDialog(true)
              }
            >
              Se déconnecter
            </Button>

          </Card>

          {/* ==================== ACCES RAPIDES ==================== */}

          <Card sx={{ p: 3 }}>

            <Typography
              variant="h6"
              fontWeight={800}
              color="#0F2942"
              sx={{ mb: 3 }}
            >
              Accès rapides
            </Typography>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Plane size={20} />}
              endIcon={<ArrowRight size={17} />}

              onClick={() =>
                navigate("/user/destinations")
              }

              sx={{
                justifyContent: "space-between",
                mb: 2,
              }}
            >
              Explorer les destinations
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Route size={20} />}
              endIcon={<ArrowRight size={17} />}

              onClick={() =>
                navigate("/user/itineraries")
              }

              sx={{
                justifyContent: "space-between",
                mb: 2,
              }}
            >
              Mes itinéraires
            </Button>

            <Button
              fullWidth
              variant="outlined"
              startIcon={<Bell size={20} />}
              endIcon={<ArrowRight size={17} />}

              onClick={() =>
                navigate("/user/notifications")
              }

              sx={{
                justifyContent: "space-between",
              }}
            >
              Mes notifications
            </Button>

          </Card>

        </Box>

      </Box>

      {/* ==================== CONFIRMATION DECONNEXION ==================== */}

      <Dialog
        open={logoutDialog}
        onClose={() => setLogoutDialog(false)}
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
            <LogOut size={30} />
          </Box>

          <Typography
            component="span"
            variant="h6"
            fontWeight={800}
          >
            Se déconnecter ?
          </Typography>

        </DialogTitle>

        <DialogContent>

          <DialogContentText textAlign="center">
            Voulez-vous vraiment quitter votre
            espace personnel TravelFlow ?
          </DialogContentText>

        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>

          <Button
            fullWidth
            variant="outlined"
            onClick={() => setLogoutDialog(false)}
          >
            Annuler
          </Button>

          <Button
            fullWidth
            variant="contained"
            color="error"
            startIcon={<LogOut size={18} />}
            onClick={handleLogout}
          >
            Déconnexion
          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  );
}