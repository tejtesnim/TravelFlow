import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Box,
  Typography,
  Button,
  Card,
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";

import {
  Globe,
  Route,
  CalendarDays,
  Bell,
  Plane,
  Plus,
  ArrowRight,
  MapPin,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext.jsx";

import destinationService from "../../services/destinationService.js";
import itineraryService from "../../services/itineraryService.js";
import notificationService from "../../services/notificationService.js";

import StatCard from "../../components/common/StatCard.jsx";
import DestinationCard from "../../components/destinations/DestinationCard.jsx";

import loginBg from "../../assets/images/login-bg.jpg";

export default function UserDashboard() {

  const navigate = useNavigate();

  const { user } = useAuth();

  const [destinations, setDestinations] = useState([]);
  const [itineraries, setItineraries] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Charger les données des microservices

  const loadDashboard = async () => {

    setLoading(true);
    setError("");

    try {

      const [
        destinationsData,
        itinerariesData,
        notificationsCount,
      ] = await Promise.allSettled([

        destinationService.getAll(),

        itineraryService.getMyItineraries(),

        notificationService.getUnreadCount(),

      ]);

      const errors = [];

      if (destinationsData.status === "fulfilled") {

        setDestinations(destinationsData.value);

      } else {

        errors.push("destinations");
      }

      if (itinerariesData.status === "fulfilled") {

        setItineraries(itinerariesData.value);

      } else {

        errors.push("itinéraires");
      }

      if (notificationsCount.status === "fulfilled") {

        setUnreadCount(notificationsCount.value);

      } else {

        errors.push("notifications");
      }

      if (errors.length > 0) {

        setError(
          `Impossible de charger : ${errors.join(", ")}.`
        );
      }

    } catch (err) {

      console.error(err);

      setError(
        "Impossible de charger le tableau de bord."
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    loadDashboard();

  }, []);

  // Date locale au format YYYY-MM-DD

  const now = new Date();

  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");

  // Voyages à venir

  const upcomingItineraries = itineraries

    .filter(
      (itinerary) => itinerary.startDate >= today
    )

    .sort(
      (a, b) =>
        a.startDate.localeCompare(b.startDate)
    );

  // Trouver la destination associée

  const getDestination = (destinationId) => {

    return destinations.find(
      (destination) =>
        Number(destination.id) === Number(destinationId)
    );
  };

  // Formater les dates

  const formatDate = (date) => {

    if (!date) return "Non définie";

    return new Date(`${date}T00:00:00`)
      .toLocaleDateString("fr-FR", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
  };

  const firstName =
    user?.fullName?.split(" ")[0] || "Voyageur";

  return (

    <Box>

      {/* Bannière de bienvenue */}

      <Box
        sx={{
          minHeight: 280,
          borderRadius: "24px",
          overflow: "hidden",

          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(8,28,48,0.90),
              rgba(8,28,48,0.25)
            ),
            url(${loginBg})
          `,

          backgroundSize: "cover",
          backgroundPosition: "center",

          display: "flex",
          alignItems: "center",

          p: { xs: 3, md: 5 },
          mb: 4,
          color: "#FFFFFF",
        }}
      >

        <Box sx={{ maxWidth: 600 }}>

          <Typography
            sx={{
              fontSize: 12,
              letterSpacing: 3,
              fontWeight: 700,
              color: "#67E8F9",
              mb: 2,
            }}
          >
            EXPLORE. PLAN. TRAVEL.
          </Typography>

          <Typography
            variant="h3"
            sx={{
              fontSize: {
                xs: "2rem",
                md: "2.8rem",
              },
              fontWeight: 800,
              mb: 2,
            }}
          >
            Bonjour, {firstName} !
          </Typography>

          <Typography
            sx={{
              color: "rgba(255,255,255,0.85)",
              lineHeight: 1.8,
              mb: 3,
            }}
          >
            Découvrez le monde, organisez vos voyages
            et créez des souvenirs inoubliables.
            Votre prochaine aventure commence ici.
          </Typography>

          <Button
            variant="contained"
            color="secondary"
            startIcon={<Plus size={20} />}
            onClick={() =>
              navigate("/user/itineraries/create")
            }
            sx={{
              color: "#FFFFFF",
              px: 3,
              py: 1.5,
            }}
          >
            Planifier un voyage
          </Button>

        </Box>

      </Box>

      {/* Message d'erreur */}

      {error && (

        <Alert
          severity="warning"
          sx={{ mb: 3 }}

          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshCw size={16} />}
              onClick={loadDashboard}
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
            py: 8,
          }}
        >
          <CircularProgress color="secondary" />
        </Box>

      ) : (

        <>

          {/* Statistiques */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "1fr",
                sm: "repeat(2, 1fr)",
                lg: "repeat(4, 1fr)",
              },

              gap: 3,
              mb: 5,
            }}
          >

            <StatCard
              title="Destinations"
              value={destinations.length}
              icon={Globe}
              color="#0891B2"
              background="#CFFAFE"
              subtitle="À explorer"
            />

            <StatCard
              title="Mes voyages"
              value={itineraries.length}
              icon={Route}
              color="#2563EB"
              background="#DBEAFE"
              subtitle="Itinéraires créés"
            />

            <StatCard
              title="Voyages à venir"
              value={upcomingItineraries.length}
              icon={CalendarDays}
              color="#16A34A"
              background="#DCFCE7"
              subtitle="Prochaines aventures"
            />

            <StatCard
              title="Notifications"
              value={unreadCount}
              icon={Bell}
              color="#D97706"
              background="#FEF3C7"
              subtitle="Messages non lus"
            />

          </Box>

          {/* Destinations */}

          <Box sx={{ mb: 5 }}>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                mb: 3,
              }}
            >

              <Box>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  color="#0F2942"
                >
                  Destinations à découvrir
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Trouvez votre prochaine destination.
                </Typography>

              </Box>

              <Button
                color="secondary"
                endIcon={<ArrowRight size={18} />}
                onClick={() =>
                  navigate("/user/destinations")
                }
              >
                Voir tout
              </Button>

            </Box>

            {destinations.length === 0 ? (

              <Card sx={{ p: 4, textAlign: "center" }}>

                <Globe size={40} color="#94A3B8" />

                <Typography
                  color="text.secondary"
                  sx={{ mt: 2 }}
                >
                  Aucune destination disponible.
                </Typography>

              </Card>

            ) : (

              <Box
                sx={{
                  display: "grid",

                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, 1fr)",
                    lg: "repeat(3, 1fr)",
                  },

                  gap: 3,
                }}
              >

                {destinations.slice(0, 3).map(
                  (destination) => (

                    <DestinationCard
                      key={destination.id}
                      destination={destination}
                      onClick={(item) =>
                        navigate(
                          `/user/destinations/${item.id}`
                        )
                      }
                    />

                  )
                )}

              </Box>

            )}

          </Box>

          {/* Prochains voyages */}

          <Box>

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

              <Box>

                <Typography
                  variant="h5"
                  fontWeight={800}
                  color="#0F2942"
                >
                  Mes prochains voyages
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 0.5 }}
                >
                  Retrouvez vos prochaines aventures.
                </Typography>

              </Box>

              <Button
                color="secondary"
                endIcon={<ArrowRight size={18} />}
                onClick={() =>
                  navigate("/user/itineraries")
                }
              >
                Voir mes voyages
              </Button>

            </Box>

            {upcomingItineraries.length === 0 ? (

              <Card
                sx={{
                  p: 5,
                  textAlign: "center",
                }}
              >

                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    backgroundColor: "#CFFAFE",
                    color: "#0891B2",
                    display: "grid",
                    placeItems: "center",
                    mx: "auto",
                    mb: 2,
                  }}
                >
                  <Plane size={36} />
                </Box>

                <Typography
                  variant="h6"
                  fontWeight={700}
                >
                  Aucun voyage prévu
                </Typography>

                <Typography
                  color="text.secondary"
                  sx={{ mt: 1, mb: 3 }}
                >
                  Commencez à planifier votre
                  prochaine aventure.
                </Typography>

                <Button
                  variant="contained"
                  startIcon={<Plus size={18} />}
                  onClick={() =>
                    navigate("/user/itineraries/create")
                  }
                >
                  Créer un itinéraire
                </Button>

              </Card>

            ) : (

              <Box
                sx={{
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >

                {upcomingItineraries.slice(0, 3).map(
                  (itinerary) => {

                    const destination =
                      getDestination(
                        itinerary.destinationId
                      );

                    return (

                      <Card
                        key={itinerary.id}

                        sx={{
                          p: 2.5,
                          display: "flex",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: 2,
                        }}
                      >

                        <Box
                          sx={{
                            width: 60,
                            height: 60,
                            borderRadius: "16px",
                            backgroundColor: "#CFFAFE",
                            color: "#0891B2",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Plane size={27} />
                        </Box>

                        <Box sx={{ flexGrow: 1 }}>

                          <Typography
                            fontWeight={800}
                            color="#0F2942"
                          >
                            Voyage à {
                              destination?.name ||
                              `Destination ${itinerary.destinationId}`
                            }
                          </Typography>

                          <Box
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 0.5,
                              color: "#64748B",
                              mt: 0.5,
                            }}
                          >

                            <MapPin size={14} />

                            <Typography variant="caption">
                              {destination?.country ||
                                "Destination"}
                            </Typography>

                          </Box>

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
                          label="À venir"
                          color="success"
                          size="small"
                          variant="outlined"
                        />

                      </Card>

                    );
                  }
                )}

              </Box>

            )}

          </Box>

        </>

      )}

    </Box>
  );
}