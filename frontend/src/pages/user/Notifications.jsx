import {
  useEffect,
  useState,
  useMemo,
} from "react";

import {
  Box,
  Typography,
  Button,
  Card,
  Chip,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import {
  Bell,
  BellOff,
  Mail,
  CheckCheck,
  RefreshCw,
  Trash2,
} from "lucide-react";

import { toast } from "react-toastify";

import notificationService
  from "../../services/notificationService.js";

import NotificationCard
  from "../../components/notifications/NotificationCard.jsx";

// Composant statistique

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

export default function Notifications() {

  const [notifications, setNotifications] =
    useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [filter, setFilter] = useState("ALL");

  const [retry, setRetry] = useState(0);

  const [processing, setProcessing] =
    useState(false);

  const [
    selectedNotification,
    setSelectedNotification,
  ] = useState(null);

  // Charger les notifications

  useEffect(() => {

    let active = true;

    const loadNotifications = async () => {

      setLoading(true);
      setError("");

      try {

        const data =
          await notificationService.getMyNotifications();

        if (active) {

          setNotifications(data);
        }

      } catch (err) {

        console.error(err);

        if (active) {

          setError(
            "Impossible de charger vos notifications."
          );
        }

      } finally {

        if (active) {
          setLoading(false);
        }
      }
    };

    loadNotifications();

    return () => {
      active = false;
    };

  }, [retry]);

  // Statistiques

  const total = notifications.length;

  const unread = notifications.filter(
    (item) => item.isRead !== true
  ).length;

  const read = total - unread;

  // Filtrer et trier les notifications

  const filteredNotifications = useMemo(() => {

    return notifications

      .filter((notification) => {

        if (filter === "UNREAD") {

          return notification.isRead !== true;
        }

        if (filter === "READ") {

          return notification.isRead === true;
        }

        return true;
      })

      .sort((a, b) => {

        return String(b.createdAt || "")
          .localeCompare(String(a.createdAt || ""));
      });

  }, [notifications, filter]);

  // Informer le layout que le compteur a changé

  const refreshNotificationCounter = () => {

    window.dispatchEvent(
      new Event("notifications-updated")
    );
  };

  // Marquer une notification comme lue

  const handleMarkAsRead = async (notification) => {

    if (processing || notification.isRead) return;

    setProcessing(true);

    try {

      await notificationService.markAsRead(
        notification.id
      );

      setNotifications((previous) =>

        previous.map((item) =>

          item.id === notification.id

            ? { ...item, isRead: true }

            : item
        )
      );

      refreshNotificationCounter();

      toast.success(
        "Notification marquée comme lue."
      );

    } catch (err) {

      console.error(err);

      toast.error(
        "Impossible de marquer cette notification comme lue."
      );

    } finally {

      setProcessing(false);
    }
  };

  // Marquer toutes les notifications comme lues

  const handleMarkAllAsRead = async () => {

    if (processing || unread === 0) return;

    setProcessing(true);

    try {

      await notificationService.markAllAsRead();

      setNotifications((previous) =>

        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      refreshNotificationCounter();

      toast.success(
        "Toutes les notifications ont été marquées comme lues."
      );

      // Recharger pour récupérer les éventuelles
      // nouvelles notifications arrivées entre-temps.

      setRetry((value) => value + 1);

    } catch (err) {

      console.error(err);

      toast.error(
        "Impossible de marquer toutes les notifications comme lues."
      );

    } finally {

      setProcessing(false);
    }
  };

  // Ouvrir la confirmation

  const handleDelete = (notification) => {

    setSelectedNotification(notification);
  };

  // Fermer la confirmation

  const handleCloseDialog = () => {

    if (!processing) {

      setSelectedNotification(null);
    }
  };

  // Supprimer une notification

  const confirmDelete = async () => {

    if (!selectedNotification || processing) return;

    setProcessing(true);

    try {

      await notificationService.delete(
        selectedNotification.id
      );

      setNotifications((previous) =>

        previous.filter(
          (item) =>
            item.id !== selectedNotification.id
        )
      );

      setSelectedNotification(null);

      refreshNotificationCounter();

      toast.success(
        "Notification supprimée avec succès."
      );

    } catch (err) {

      if (err.response?.status === 404) {

        setNotifications((previous) =>

          previous.filter(
            (item) =>
              item.id !== selectedNotification.id
          )
        );

        setSelectedNotification(null);

        refreshNotificationCounter();

        toast.info(
          "Cette notification n'existe plus."
        );

      } else {

        toast.error(
          "Impossible de supprimer cette notification."
        );
      }

    } finally {

      setProcessing(false);
    }
  };

  // Filtres

  const filters = [
    {
      value: "ALL",
      label: `Toutes (${total})`,
    },
    {
      value: "UNREAD",
      label: `Non lues (${unread})`,
    },
    {
      value: "READ",
      label: `Lues (${read})`,
    },
  ];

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

          <Bell size={20} />

          <Typography
            fontSize={12}
            fontWeight={700}
            letterSpacing={2}
          >
            RESTEZ INFORMÉ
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
          Mes notifications
        </Typography>

        <Typography
          sx={{
            color: "rgba(255,255,255,0.85)",
          }}
        >
          Retrouvez toutes les informations
          relatives à vos voyages.
        </Typography>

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

      ) : (

        <>

          {/* Statistiques */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(3, 1fr)",
              },

              gap: 3,
              mb: 4,
            }}
          >

            <NotificationStat
              title="Total notifications"
              value={total}
              icon={Bell}
              color="#0F2942"
              background="#E2E8F0"
            />

            <NotificationStat
              title="Non lues"
              value={unread}
              icon={Mail}
              color="#0891B2"
              background="#CFFAFE"
            />

            <NotificationStat
              title="Lues"
              value={read}
              icon={CheckCheck}
              color="#16A34A"
              background="#DCFCE7"
            />

          </Box>

          {/* Filtres et actions */}

          <Card sx={{ p: 2.5, mb: 3 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
              }}
            >

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                }}
              >

                {filters.map((item) => (

                  <Chip
                    key={item.value}
                    label={item.label}
                    clickable

                    onClick={() =>
                      setFilter(item.value)
                    }

                    sx={{
                      fontWeight: 700,
                      px: 1,

                      backgroundColor:
                        filter === item.value
                          ? "#0F2942"
                          : "#F1F5F9",

                      color:
                        filter === item.value
                          ? "#FFFFFF"
                          : "#64748B",

                      "&:hover": {
                        backgroundColor:
                          filter === item.value
                            ? "#164E63"
                            : "#E2E8F0",
                      },
                    }}
                  />

                ))}

              </Box>

              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1.5,
                }}
              >

                <Button
                  variant="outlined"
                  color="secondary"
                  startIcon={<CheckCheck size={18} />}
                  onClick={handleMarkAllAsRead}
                  disabled={processing || unread === 0}
                >
                  Tout marquer comme lu
                </Button>

                <Button
                  variant="outlined"
                  startIcon={<RefreshCw size={18} />}
                  disabled={processing}

                  onClick={() =>
                    setRetry((value) => value + 1)
                  }
                >
                  Actualiser
                </Button>

              </Box>

            </Box>

          </Card>

          <Typography
            color="text.secondary"
            fontSize={14}
            sx={{ mb: 3 }}
          >
            {filteredNotifications.length}
            {" notification(s)"}
          </Typography>

          {/* Aucun résultat */}

          {filteredNotifications.length === 0 ? (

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
                  borderRadius: "24px",
                  backgroundColor: "#ECFEFF",
                  color: "#0891B2",
                  display: "grid",
                  placeItems: "center",
                  mx: "auto",
                  mb: 3,
                }}
              >
                <BellOff size={40} />
              </Box>

              <Typography
                variant="h5"
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 2 }}
              >
                Aucune notification
              </Typography>

              <Typography
                color="text.secondary"
                sx={{ mb: 3 }}
              >
                {filter === "UNREAD"

                  ? "Vous êtes à jour ! Toutes vos notifications ont été lues."

                  : filter === "READ"

                    ? "Vous n'avez aucune notification lue."

                    : "Vos notifications apparaîtront ici après la création de vos voyages."}
              </Typography>

              {filter !== "ALL" && (

                <Button
                  variant="outlined"
                  onClick={() => setFilter("ALL")}
                >
                  Voir toutes les notifications
                </Button>

              )}

            </Card>

          ) : (

            /* Liste des notifications */

            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >

              {filteredNotifications.map(
                (notification) => (

                  <NotificationCard
                    key={notification.id}
                    notification={notification}
                    onRead={handleMarkAsRead}
                    onDelete={handleDelete}
                    disabled={processing}
                  />

                )
              )}

            </Box>

          )}

        </>

      )}

      {/* Confirmation de suppression */}

      <Dialog
        open={Boolean(selectedNotification)}
        onClose={handleCloseDialog}
        maxWidth="xs"
        fullWidth
      >

        <DialogTitle sx={{ textAlign: "center", pt: 4 }}>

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
            Supprimer cette notification ?
          </Typography>

        </DialogTitle>

        <DialogContent>

          <DialogContentText textAlign="center">
            Voulez-vous vraiment supprimer cette
            notification ? Cette action est irréversible.
          </DialogContentText>

        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>

          <Button
            variant="outlined"
            fullWidth
            disabled={processing}
            onClick={handleCloseDialog}
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            color="error"
            fullWidth
            disabled={processing}
            onClick={confirmDelete}

            startIcon={
              processing ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <Trash2 size={18} />
              )
            }
          >
            {processing
              ? "Suppression..."
              : "Supprimer"}
          </Button>

        </DialogActions>

      </Dialog>

    </Box>
  );
}