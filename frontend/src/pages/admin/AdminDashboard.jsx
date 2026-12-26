import { useEffect, useState, useMemo } from "react";

import { useNavigate } from "react-router-dom";

import {
  Box,
  Card,
  Typography,
  Button,
  Avatar,
  Chip,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";

import {
  Users,
  Globe,
  Route,
  Bell,
  ShieldCheck,
  RefreshCw,
  ArrowRight,
  CalendarDays,
  ChartNoAxesCombined,
  Plane,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  Legend,
} from "recharts";

import { useAuth } from "../../context/AuthContext.jsx";

import authService from "../../services/authService.js";
import destinationService from "../../services/destinationService.js";
import itineraryService from "../../services/itineraryService.js";
import notificationService from "../../services/notificationService.js";

import {
  getItineraryStatus,
} from "../../utils/itineraryUtils.js";

import {
  formatDate,
} from "../../utils/dateUtils.js";

// ==========================================
// COULEURS DES GRAPHIQUES
// ==========================================

const COLORS = {
  primary: "#0F2942",
  secondary: "#0891B2",
  success: "#16A34A",
  warning: "#F59E0B",
  purple: "#7C3AED",
};

// ==========================================
// COMPOSANT STATISTIQUE
// ==========================================

function AdminStat({
  title,
  value,
  icon: Icon,
  color,
  background,
  subtitle,
  onClick,
}) {

  return (

    <Card
      sx={{
        p: 3,
        height: "100%",
        transition: "all 0.3s ease",

        "&:hover": {
          transform: "translateY(-4px)",
          boxShadow:
            "0 12px 30px rgba(15,41,66,0.10)",
        },
      }}
    >

      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 2,
          mb: 2,
        }}
      >

        <Box>

          <Typography
            fontSize={13}
            color="text.secondary"
            fontWeight={600}
            sx={{ mb: 1 }}
          >
            {title}
          </Typography>

          <Typography
            variant="h3"
            fontWeight={800}
            color="#0F2942"
          >
            {value}
          </Typography>

        </Box>

        <Box
          sx={{
            width: 58,
            height: 58,
            flexShrink: 0,
            borderRadius: "17px",
            backgroundColor: background,
            color: color,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={28} />
        </Box>

      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
      >
        {subtitle}
      </Typography>

      <Button
        size="small"
        endIcon={<ArrowRight size={15} />}
        onClick={onClick}

        sx={{
          display: "flex",
          mt: 2,
          p: 0,
          color: color,
          fontWeight: 700,
        }}
      >
        Voir les détails
      </Button>

    </Card>
  );
}

// ==========================================
// CONTENEUR DE GRAPHIQUE
// ==========================================

function ChartCard({
  title,
  subtitle,
  children,
}) {

  return (

    <Card
      sx={{
        p: { xs: 2, md: 3 },
        height: "100%",
        minWidth: 0,
      }}
    >

      <Typography
        variant="h6"
        fontWeight={800}
        color="#0F2942"
      >
        {title}
      </Typography>

      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mt: 0.5, mb: 3 }}
      >
        {subtitle}
      </Typography>

      {children}

    </Card>
  );
}

// ==========================================
// GRAPHIQUE VIDE
// ==========================================

function EmptyChart({
  message = "Aucune donnée disponible.",
}) {

  return (

    <Box
      sx={{
        height: 280,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 2,
        color: "#94A3B8",
      }}
    >

      <ChartNoAxesCombined size={45} />

      <Typography
        variant="body2"
        textAlign="center"
      >
        {message}
      </Typography>

    </Box>
  );
}

// ==========================================
// PAGE ADMIN DASHBOARD
// ==========================================

export default function AdminDashboard() {

  const navigate = useNavigate();

  const { user } = useAuth();

  const [users, setUsers] = useState(null);

  const [destinations, setDestinations] =
    useState(null);

  const [itineraries, setItineraries] =
    useState(null);

  const [notifications, setNotifications] =
    useState(null);

  const [loading, setLoading] = useState(true);

  const [errors, setErrors] = useState([]);

  const [retry, setRetry] = useState(0);

  // ==========================================
  // CHARGEMENT DES DONNEES
  // ==========================================

  useEffect(() => {

    let active = true;

    const loadDashboard = async () => {

      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([

        authService.getAllUsers(),

        destinationService.getAll(),

        itineraryService.getAll(),

        notificationService.getAll(),

      ]);

      if (!active) return;

      const failedServices = [];

      const services = [

        {
          name: "Auth Service",
          setter: setUsers,
        },

        {
          name: "Destination Service",
          setter: setDestinations,
        },

        {
          name: "Itinerary Service",
          setter: setItineraries,
        },

        {
          name: "Notification Service",
          setter: setNotifications,
        },

      ];

      results.forEach((result, index) => {

        if (
          result.status === "fulfilled" &&
          Array.isArray(result.value)
        ) {

          services[index].setter(result.value);

        } else {

          services[index].setter(null);

          failedServices.push(
            services[index].name
          );

          console.error(
            services[index].name,
            result.reason
          );
        }
      });

      setErrors(failedServices);

      setLoading(false);
    };

    loadDashboard();

    return () => {
      active = false;
    };

  }, [retry]);

  // ==========================================
  // ASSOCIATION DES DESTINATIONS
  // ==========================================

  const destinationMap = useMemo(() => {

    return new Map(

      (destinations || []).map(
        (item) => [Number(item.id), item]
      )

    );

  }, [destinations]);

  // ==========================================
  // ASSOCIATION DES UTILISATEURS
  // ==========================================

  const userMap = useMemo(() => {

    return new Map(

      (users || []).map(
        (item) => [Number(item.id), item]
      )

    );

  }, [users]);

  // ==========================================
  // STATISTIQUES GLOBALES
  // ==========================================

  const stats = {

    users: users?.length ?? "—",

    travelers: users
      ? users.filter(
          (item) => item.role === "USER"
        ).length
      : "—",

    destinations: destinations?.length ?? "—",

    countries: destinations
      ? new Set(
          destinations.map(
            (item) => item.country
          )
        ).size
      : "—",

    itineraries: itineraries?.length ?? "—",

    notifications: notifications?.length ?? "—",

    unread: notifications
      ? notifications.filter(
          (item) => item.isRead !== true
        ).length
      : "—",

  };

  // ==========================================
  // DESTINATIONS POPULAIRES
  // ==========================================

  const popularDestinations = useMemo(() => {

    if (!itineraries) return [];

    const counts = new Map();

    itineraries.forEach((item) => {

      const id = Number(item.destinationId);

      counts.set(
        id,
        (counts.get(id) || 0) + 1
      );
    });

    return Array.from(counts.entries())

      .map(([id, count]) => ({

        id,

        name:
          destinationMap.get(id)?.name ||
          `Destination #${id}`,

        voyages: count,

      }))

      .sort(
        (a, b) => b.voyages - a.voyages
      )

      .slice(0, 6);

  }, [itineraries, destinationMap]);

  // ==========================================
  // REPARTITION DES STATUTS
  // ==========================================

  const statusData = useMemo(() => {

    if (!itineraries) return [];

    const counts = {
      UPCOMING: 0,
      ONGOING: 0,
      COMPLETED: 0,
    };

    itineraries.forEach((item) => {

      const status =
        getItineraryStatus(item).value;

      if (status in counts) {

        counts[status]++;
      }
    });

    return [

      {
        name: "À venir",
        value: counts.UPCOMING,
        color: COLORS.secondary,
      },

      {
        name: "En cours",
        value: counts.ONGOING,
        color: COLORS.warning,
      },

      {
        name: "Terminés",
        value: counts.COMPLETED,
        color: COLORS.success,
      },

    ].filter((item) => item.value > 0);

  }, [itineraries]);

  // ==========================================
  // EVOLUTION MENSUELLE
  // ==========================================

  const monthlyData = useMemo(() => {

    if (!itineraries) return [];

    const months = new Map();

    itineraries.forEach((item) => {

      if (!item.startDate) return;

      const key = item.startDate.slice(0, 7);

      if (!/^\d{4}-\d{2}$/.test(key)) return;

      months.set(
        key,
        (months.get(key) || 0) + 1
      );
    });

    const sortedKeys =
      Array.from(months.keys()).sort();

    if (sortedKeys.length === 0) return [];

    const lastKey =
      sortedKeys[sortedKeys.length - 1];

    const [year, month] =
      lastKey.split("-").map(Number);

    // Afficher les six mois se terminant
    // au dernier mois de départ enregistré.

    return Array.from(
      { length: 6 },
      (_, index) => {

        const date = new Date(
          year,
          month - 1 - (5 - index),
          1
        );

        const key =
          `${date.getFullYear()}-` +
          String(
            date.getMonth() + 1
          ).padStart(2, "0");

        return {

          mois: date.toLocaleDateString(
            "fr-FR",
            {
              month: "short",
              year: "2-digit",
            }
          ),

          voyages: months.get(key) || 0,

        };
      }
    );

  }, [itineraries]);

  // ==========================================
  // PROCHAINS VOYAGES
  // ==========================================

  const upcomingItineraries = useMemo(() => {

    return (itineraries || [])

      .filter(
        (item) =>
          getItineraryStatus(item).value ===
          "UPCOMING"
      )

      .sort(
        (a, b) =>
          String(a.startDate).localeCompare(
            String(b.startDate)
          )
      )

      .slice(0, 5);

  }, [itineraries]);

  // ==========================================
  // ACCES RAPIDES
  // ==========================================

  const quickActions = [

    {
      title: "Gérer les destinations",
      description: "Ajouter et modifier les destinations",
      icon: Globe,
      path: "/admin/destinations",
      color: "#0891B2",
      background: "#CFFAFE",
    },

    {
      title: "Gérer les utilisateurs",
      description: "Administrer les comptes",
      icon: Users,
      path: "/admin/users",
      color: "#2563EB",
      background: "#DBEAFE",
    },

    {
      title: "Gérer les itinéraires",
      description: "Superviser les voyages",
      icon: Route,
      path: "/admin/itineraries",
      color: "#7C3AED",
      background: "#EDE9FE",
    },

    {
      title: "Gérer les notifications",
      description: "Consulter les messages générés",
      icon: Bell,
      path: "/admin/notifications",
      color: "#D97706",
      background: "#FEF3C7",
    },

  ];

  // ==========================================
  // INTERFACE
  // ==========================================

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
          position: "relative",
          overflow: "hidden",
        }}
      >

        <Box
          sx={{
            position: "absolute",
            right: -40,
            top: -60,
            width: 240,
            height: 240,
            borderRadius: "50%",
            backgroundColor:
              "rgba(255,255,255,0.05)",
            pointerEvents: "none",
          }}
        />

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
            CONSOLE D'ADMINISTRATION
          </Typography>

        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 3,
            position: "relative",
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
              Tableau de bord
            </Typography>

            <Typography
              sx={{
                color: "#CBD5E1",
                mb: 1,
              }}
            >
              Bienvenue, {user?.fullName}
            </Typography>

            <Typography
              variant="body2"
              sx={{ color: "#CBD5E1" }}
            >
              Supervisez votre plateforme TravelFlow.
            </Typography>

          </Box>

          <Button
            variant="contained"
            disabled={loading}

            startIcon={
              loading ? (
                <CircularProgress
                  size={18}
                  color="inherit"
                />
              ) : (
                <RefreshCw size={18} />
              )
            }

            onClick={() =>
              setRetry((value) => value + 1)
            }

            sx={{
              backgroundColor: "#FFFFFF",
              color: "#0F2942",

              "&:hover": {
                backgroundColor: "#CFFAFE",
              },

              "&.Mui-disabled": {
                backgroundColor:
                  "rgba(255,255,255,0.2)",
                color: "#CBD5E1",
              },
            }}
          >
            Actualiser
          </Button>

        </Box>

      </Box>

      {/* ==================== CHARGEMENT ==================== */}

      {loading ? (

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
            py: 10,
          }}
        >

          <CircularProgress color="secondary" />

          <Typography color="text.secondary">
            Chargement du tableau de bord...
          </Typography>

        </Box>

      ) : (

        <>

          {/* ==================== ERREURS ==================== */}

          {errors.length > 0 && (

            <Alert
              severity="warning"
              sx={{ mb: 3 }}

              action={
                <Button
                  color="inherit"
                  onClick={() =>
                    setRetry(
                      (value) => value + 1
                    )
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

            <AdminStat
              title="Total utilisateurs"
              value={stats.users}
              icon={Users}
              color="#2563EB"
              background="#DBEAFE"
              subtitle={`${stats.travelers} voyageurs`}
              onClick={() =>
                navigate("/admin/users")
              }
            />

            <AdminStat
              title="Destinations"
              value={stats.destinations}
              icon={Globe}
              color="#0891B2"
              background="#CFFAFE"
              subtitle={`${stats.countries} pays disponibles`}
              onClick={() =>
                navigate("/admin/destinations")
              }
            />

            <AdminStat
              title="Itinéraires"
              value={stats.itineraries}
              icon={Route}
              color="#7C3AED"
              background="#EDE9FE"
              subtitle="Voyages enregistrés"
              onClick={() =>
                navigate("/admin/itineraries")
              }
            />

            <AdminStat
              title="Notifications"
              value={stats.notifications}
              icon={Bell}
              color="#D97706"
              background="#FEF3C7"
              subtitle={`${stats.unread} non lues`}
              onClick={() =>
                navigate("/admin/notifications")
              }
            />

          </Box>

          {/* ==================== GRAPHIQUES ==================== */}

          <Box
            sx={{
              display: "grid",

              gridTemplateColumns: {
                xs: "1fr",
                lg: "1.4fr 1fr",
              },

              gap: 3,
              mb: 4,
            }}
          >

            {/* Destinations populaires */}

            <ChartCard
              title="Destinations populaires"
              subtitle="Les six destinations les plus planifiées"
            >

              {popularDestinations.length > 0 ? (

                <ResponsiveContainer
                  width="100%"
                  height={310}
                >

                  <BarChart
                    data={popularDestinations}
                    layout="vertical"

                    margin={{
                      top: 5,
                      right: 20,
                      bottom: 5,
                      left: 5,
                    }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      tick={{ fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 11 }}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip
                      cursor={{
                        fill: "#F1F5F9",
                      }}

                      contentStyle={{
                        borderRadius: 12,
                        border:
                          "1px solid #E2E8F0",
                      }}
                    />

                    <Bar
                      dataKey="voyages"
                      name="Itinéraires"
                      fill="#0891B2"
                      radius={[0, 7, 7, 0]}
                      barSize={24}
                    />

                  </BarChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart
                  message={
                    itineraries === null
                      ? "Service itinéraires indisponible."
                      : "Aucun voyage enregistré."
                  }
                />

              )}

            </ChartCard>

            {/* Répartition des statuts */}

            <ChartCard
              title="Statut des voyages"
              subtitle="Répartition selon les dates de voyage"
            >

              {statusData.length > 0 ? (

                <>

                  <ResponsiveContainer
                    width="100%"
                    height={270}
                  >

                    <PieChart>

                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius="55%"
                        outerRadius="80%"
                        paddingAngle={3}
                        stroke="none"
                      >

                        {statusData.map((item) => (

                          <Cell
                            key={item.name}
                            fill={item.color}
                          />

                        ))}

                      </Pie>

                      <Tooltip />

                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                      />

                    </PieChart>

                  </ResponsiveContainer>

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      flexWrap: "wrap",
                      gap: 2,
                    }}
                  >

                    {statusData.map((item) => (

                      <Box
                        key={item.name}
                        sx={{ textAlign: "center" }}
                      >

                        <Typography
                          variant="h6"
                          fontWeight={800}
                          color={item.color}
                        >
                          {item.value}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {item.name}
                        </Typography>

                      </Box>

                    ))}

                  </Box>

                </>

              ) : (

                <EmptyChart />

              )}

            </ChartCard>

          </Box>

          {/* ==================== EVOLUTION MENSUELLE ==================== */}

          <Box sx={{ mb: 4 }}>

            <ChartCard
              title="Évolution mensuelle des départs"
              subtitle="Nombre de voyages par mois de départ — six mois jusqu'au dernier départ enregistré"
            >

              {monthlyData.length > 0 ? (

                <ResponsiveContainer
                  width="100%"
                  height={300}
                >

                  <AreaChart
                    data={monthlyData}

                    margin={{
                      top: 10,
                      right: 15,
                      left: 0,
                      bottom: 5,
                    }}
                  >

                    <defs>

                      <linearGradient
                        id="travelFlowGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >

                        <stop
                          offset="5%"
                          stopColor="#0891B2"
                          stopOpacity={0.35}
                        />

                        <stop
                          offset="95%"
                          stopColor="#0891B2"
                          stopOpacity={0.02}
                        />

                      </linearGradient>

                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      dataKey="mois"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />

                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border:
                          "1px solid #E2E8F0",
                      }}
                    />

                    <Area
                      type="monotone"
                      dataKey="voyages"
                      name="Départs"
                      stroke="#0891B2"
                      strokeWidth={3}
                      fill="url(#travelFlowGradient)"

                      dot={{
                        r: 4,
                        fill: "#0891B2",
                      }}

                      activeDot={{ r: 7 }}
                    />

                  </AreaChart>

                </ResponsiveContainer>

              ) : (

                <EmptyChart />

              )}

            </ChartCard>

          </Box>

          {/* ==================== PROCHAINS VOYAGES ==================== */}

          <Card sx={{ mb: 4 }}>

            <Box
              sx={{
                p: 3,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 2,
              }}
            >

              <Box>

                <Typography
                  variant="h6"
                  fontWeight={800}
                  color="#0F2942"
                >
                  Prochains voyages
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                >
                  Les cinq prochains départs planifiés
                </Typography>

              </Box>

              <Button
                variant="outlined"
                endIcon={<ArrowRight size={17} />}

                onClick={() =>
                  navigate("/admin/itineraries")
                }
              >
                Voir tous les voyages
              </Button>

            </Box>

            {upcomingItineraries.length > 0 ? (

              <TableContainer>

                <Table sx={{ minWidth: 700 }}>

                  <TableHead>

                    <TableRow
                      sx={{
                        backgroundColor: "#F8FAFC",
                      }}
                    >

                      <TableCell>
                        Voyageur
                      </TableCell>

                      <TableCell>
                        Destination
                      </TableCell>

                      <TableCell>
                        Date de départ
                      </TableCell>

                      <TableCell>
                        Date de retour
                      </TableCell>

                      <TableCell>
                        Statut
                      </TableCell>

                    </TableRow>

                  </TableHead>

                  <TableBody>

                    {upcomingItineraries.map((item) => {

                      const traveler = userMap.get(
                        Number(item.userId)
                      );

                      const destination =
                        destinationMap.get(
                          Number(item.destinationId)
                        );

                      const status =
                        getItineraryStatus(item);

                      return (

                        <TableRow
                          key={item.id}
                          hover
                        >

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
                                  width: 38,
                                  height: 38,
                                  fontSize: 13,
                                  fontWeight: 700,
                                  backgroundColor:
                                    "#CFFAFE",
                                  color: "#0E7490",
                                }}
                              >

                                {traveler?.fullName
                                  ?.trim()
                                  .slice(0, 2)
                                  .toUpperCase() ||
                                  "U"}

                              </Avatar>

                              <Box>

                                <Typography
                                  fontSize={13}
                                  fontWeight={700}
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

                          <TableCell>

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

                          </TableCell>

                          <TableCell>
                            {formatDate(item.startDate)}
                          </TableCell>

                          <TableCell>
                            {formatDate(item.endDate)}
                          </TableCell>

                          <TableCell>

                            <Chip
                              label={status.label}
                              size="small"

                              sx={{
                                backgroundColor:
                                  status.background,
                                color: status.color,
                                fontWeight: 700,
                              }}
                            />

                          </TableCell>

                        </TableRow>
                      );
                    })}

                  </TableBody>

                </Table>

              </TableContainer>

            ) : (

              <Box
                sx={{
                  py: 6,
                  textAlign: "center",
                  color: "#94A3B8",
                }}
              >

                <CalendarDays size={42} />

                <Typography sx={{ mt: 2 }}>

                  {itineraries === null
                    ? "Données des voyages indisponibles."
                    : "Aucun prochain voyage planifié."}

                </Typography>

              </Box>

            )}

          </Card>

        </>

      )}

      {/* ==================== ACCES RAPIDES ==================== */}

      <Typography
        variant="h5"
        fontWeight={800}
        color="#0F2942"
        sx={{ mb: 3 }}
      >
        Accès rapides
      </Typography>

      <Box
        sx={{
          display: "grid",

          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, 1fr)",
            xl: "repeat(4, 1fr)",
          },

          gap: 2.5,
          mb: 3,
        }}
      >

        {quickActions.map((item) => {

          const Icon = item.icon;

          return (

            <Card
              key={item.path}

              sx={{
                p: 3,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                transition: "all 0.3s ease",

                "&:hover": {
                  transform: "translateY(-4px)",
                },
              }}
            >

              <Box
                sx={{
                  width: 50,
                  height: 50,
                  borderRadius: "15px",
                  backgroundColor:
                    item.background,
                  color: item.color,
                  display: "grid",
                  placeItems: "center",
                  mb: 2,
                }}
              >
                <Icon size={25} />
              </Box>

              <Typography
                fontWeight={800}
                color="#0F2942"
                sx={{ mb: 1 }}
              >
                {item.title}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2, flexGrow: 1 }}
              >
                {item.description}
              </Typography>

              <Button
                fullWidth
                variant="outlined"
                endIcon={<ArrowRight size={16} />}

                onClick={() =>
                  navigate(item.path)
                }

                sx={{
                  color: item.color,
                  borderColor: item.color,
                }}
              >
                Accéder
              </Button>

            </Card>
          );
        })}

      </Box>

      {/* ==================== FOOTER DASHBOARD ==================== */}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          color: "#94A3B8",
          py: 2,
        }}
      >

        <Plane size={16} />

        <Typography variant="caption">
          TravelFlow — Architecture microservices
        </Typography>

      </Box>

    </Box>
  );
}