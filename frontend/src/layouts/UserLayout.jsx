import { useState, useEffect } from "react";

import {
  Outlet,
  useNavigate,
  useLocation,
} from "react-router-dom";

import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Avatar,
  Badge,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";

import {
  Plane,
  LayoutDashboard,
  Globe,
  Route,
  Bell,
  UserRound,
  LogOut,
  Menu as MenuIcon,
  ChevronDown,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../context/AuthContext.jsx";

import notificationService from "../services/notificationService.js";

const DRAWER_WIDTH = 260;

const menuItems = [
  {
    label: "Tableau de bord",
    icon: LayoutDashboard,
    path: "/user/dashboard",
  },
  {
    label: "Destinations",
    icon: Globe,
    path: "/user/destinations",
  },
  {
    label: "Mes itinéraires",
    icon: Route,
    path: "/user/itineraries",
  },
  {
    label: "Notifications",
    icon: Bell,
    path: "/user/notifications",
  },
  {
    label: "Mon profil",
    icon: UserRound,
    path: "/user/profile",
  },
];

export default function UserLayout() {

  const navigate = useNavigate();

  const location = useLocation();

  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [anchorEl, setAnchorEl] =
    useState(null);

  const [unreadCount, setUnreadCount] =
    useState(0);

  // ==========================================
  // ACTUALISATION DES NOTIFICATIONS
  // ==========================================

  useEffect(() => {

    let active = true;

    let requestId = 0;

    const fetchNotifications = async () => {

      const currentRequest = ++requestId;

      try {

        const count =
          await notificationService.getUnreadCount();

        if (
          active &&
          currentRequest === requestId
        ) {

          setUnreadCount(Number(count) || 0);
        }

      } catch (error) {

        console.error(
          "Erreur de récupération des notifications",
          error
        );
      }
    };

    // Chargement initial

    fetchNotifications();

    // Actualisation toutes les 15 secondes

    const interval = setInterval(
      fetchNotifications,
      15000
    );

    // Actualisation immédiate après lecture
    // ou suppression d'une notification

    window.addEventListener(
      "notifications-updated",
      fetchNotifications
    );

    // Nettoyage

    return () => {

      active = false;

      clearInterval(interval);

      window.removeEventListener(
        "notifications-updated",
        fetchNotifications
      );
    };

  }, [location.pathname]);

  // ==========================================
  // NAVIGATION
  // ==========================================

  const handleNavigation = (path) => {

    navigate(path);

    setMobileOpen(false);

    setAnchorEl(null);
  };

  // ==========================================
  // DECONNEXION
  // ==========================================

  const handleLogout = () => {

    setAnchorEl(null);

    logout();

    toast.success("Déconnexion réussie.");

    navigate("/login", {
      replace: true,
    });
  };

  // Initiales de l'utilisateur

  const initials =
    user?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "U";

  // Page actuelle

  const currentPage = menuItems.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(item.path + "/")
  );

  // ==========================================
  // SIDEBAR
  // ==========================================

  const sidebar = (

    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#0F2942",
        color: "#FFFFFF",
      }}
    >

      {/* Logo */}

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 3,
          py: 4,
        }}
      >

        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "14px",
            backgroundColor: "#0891B2",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Plane size={25} />
        </Box>

        <Box>

          <Typography
            variant="h6"
            fontWeight={800}
          >
            TravelFlow
          </Typography>

          <Typography
            sx={{
              fontSize: 10,
              color: "#94A3B8",
              letterSpacing: 1,
            }}
          >
            EXPLORE. PLAN. TRAVEL.
          </Typography>

        </Box>

      </Box>

      <Divider
        sx={{
          borderColor: "rgba(255,255,255,0.10)",
          mx: 2,
        }}
      />

      <Typography
        sx={{
          px: 3,
          mt: 4,
          mb: 2,
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: 1.5,
          color: "#94A3B8",
        }}
      >
        MENU PRINCIPAL
      </Typography>

      {/* Menu principal */}

      <List sx={{ px: 2 }}>

        {menuItems.map((item) => {

          const Icon = item.icon;

          const selected =
            location.pathname === item.path ||
            location.pathname.startsWith(
              item.path + "/"
            );

          return (

            <ListItemButton
              key={item.path}
              selected={selected}
              onClick={() =>
                handleNavigation(item.path)
              }

              sx={{
                borderRadius: "12px",
                mb: 1,
                py: 1.5,
                color: "#CBD5E1",

                "&:hover": {
                  backgroundColor:
                    "rgba(255,255,255,0.08)",
                },

                "&.Mui-selected": {
                  backgroundColor: "#0891B2",
                  color: "#FFFFFF",
                },

                "&.Mui-selected:hover": {
                  backgroundColor: "#0E7490",
                },
              }}
            >

              <ListItemIcon
                sx={{
                  minWidth: 38,
                  color: "inherit",
                }}
              >
                <Icon size={20} />
              </ListItemIcon>

              <ListItemText
                primary={item.label}
                slotProps={{
                  primary: {
                    fontSize: 13,
                    fontWeight: selected ? 700 : 500,
                  },
                }}
              />

              {/* Compteur des notifications */}

              {item.path === "/user/notifications" &&
                unreadCount > 0 && (

                  <Box
                    sx={{
                      backgroundColor: "#EF4444",
                      color: "#FFFFFF",
                      borderRadius: "20px",
                      px: 1,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    {unreadCount > 99
                      ? "99+"
                      : unreadCount}
                  </Box>

                )}

            </ListItemButton>
          );
        })}

      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Déconnexion */}

      <Box sx={{ px: 2, pb: 3 }}>

        <Divider
          sx={{
            borderColor: "rgba(255,255,255,0.10)",
            mb: 2,
          }}
        />

        <ListItemButton
          onClick={handleLogout}

          sx={{
            borderRadius: "12px",
            color: "#FCA5A5",

            "&:hover": {
              backgroundColor:
                "rgba(239,68,68,0.12)",
            },
          }}
        >

          <ListItemIcon
            sx={{
              color: "inherit",
              minWidth: 38,
            }}
          >
            <LogOut size={20} />
          </ListItemIcon>

          <ListItemText primary="Déconnexion" />

        </ListItemButton>

        <Typography
          sx={{
            fontSize: 10,
            color: "#94A3B8",
            textAlign: "center",
            mt: 3,
          }}
        >
          TravelFlow © 2026
        </Typography>

      </Box>

    </Box>
  );

  // ==========================================
  // INTERFACE PRINCIPALE
  // ==========================================

  return (

    <Box
      sx={{
        display: "flex",
        minHeight: "100vh",
        backgroundColor: "#F8FAFC",
      }}
    >

      {/* Sidebar desktop */}

      <Drawer
        variant="permanent"

        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,

          display: {
            xs: "none",
            md: "block",
          },

          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            boxSizing: "border-box",
            border: "none",
          },
        }}
      >
        {sidebar}
      </Drawer>

      {/* Sidebar mobile */}

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}

        sx={{
          display: {
            xs: "block",
            md: "none",
          },

          "& .MuiDrawer-paper": {
            width: DRAWER_WIDTH,
            border: "none",
          },
        }}
      >
        {sidebar}
      </Drawer>

      {/* Partie principale */}

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >

        {/* Barre supérieure */}

        <AppBar
          position="sticky"
          color="inherit"

          sx={{
            backgroundColor: "#FFFFFF",
            borderBottom: "1px solid #E2E8F0",
            boxShadow: "none",
          }}
        >

          <Toolbar
            sx={{
              minHeight: "76px !important",
              gap: 2,
            }}
          >

            {/* Bouton menu mobile */}

            <IconButton
              aria-label="Ouvrir le menu"
              onClick={() => setMobileOpen(true)}

              sx={{
                display: {
                  xs: "inline-flex",
                  md: "none",
                },
              }}
            >
              <MenuIcon size={24} />
            </IconButton>

            {/* Titre de la page */}

            <Box>

              <Typography
                variant="h6"
                fontWeight={700}
                color="#0F2942"
              >
                {currentPage?.label ||
                  "Espace voyageur"}
              </Typography>

              <Typography
                variant="caption"
                color="text.secondary"

                sx={{
                  display: {
                    xs: "none",
                    sm: "block",
                  },
                }}
              >
                Bienvenue dans votre espace personnel
              </Typography>

            </Box>

            <Box sx={{ flexGrow: 1 }} />

            {/* Notifications */}

            <Tooltip title="Notifications">

              <IconButton
                aria-label="Voir les notifications"
                onClick={() =>
                  navigate("/user/notifications")
                }
              >

                <Badge
                  badgeContent={unreadCount}
                  color="error"
                  max={99}
                >

                  <Bell
                    size={23}
                    color="#475569"
                  />

                </Badge>

              </IconButton>

            </Tooltip>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ my: 2 }}
            />

            {/* Profil utilisateur */}

            <Box
              component="button"
              type="button"

              onClick={(event) =>
                setAnchorEl(event.currentTarget)
              }

              aria-label="Menu du profil"

              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                cursor: "pointer",
                background: "none",
                border: "none",
                p: 0,
                color: "inherit",
              }}
            >

              <Avatar
                sx={{
                  width: 42,
                  height: 42,
                  backgroundColor: "#CFFAFE",
                  color: "#0E7490",
                  fontWeight: 700,
                  fontSize: 15,
                }}
              >
                {initials}
              </Avatar>

              <Box
                sx={{
                  display: {
                    xs: "none",
                    sm: "block",
                  },
                  textAlign: "left",
                }}
              >

                <Typography
                  fontWeight={700}
                  fontSize={13}
                  color="#0F2942"
                >
                  {user?.fullName}
                </Typography>

                <Typography
                  fontSize={11}
                  color="text.secondary"
                >
                  Voyageur
                </Typography>

              </Box>

              <ChevronDown
                size={17}
                color="#64748B"
              />

            </Box>

            {/* Menu du profil */}

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}

              slotProps={{
                paper: {
                  sx: {
                    minWidth: 220,
                    mt: 1,
                    borderRadius: "14px",
                    boxShadow:
                      "0 10px 40px rgba(15,41,66,0.12)",
                  },
                },
              }}
            >

              <Box sx={{ px: 2, py: 1 }}>

                <Typography fontWeight={700}>
                  {user?.fullName}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {user?.email}
                </Typography>

              </Box>

              <Divider />

              <MenuItem
                onClick={() =>
                  handleNavigation("/user/profile")
                }
              >

                <ListItemIcon>
                  <UserRound size={18} />
                </ListItemIcon>

                Mon profil

              </MenuItem>

              <MenuItem
                onClick={handleLogout}
                sx={{ color: "#DC2626" }}
              >

                <ListItemIcon
                  sx={{ color: "#DC2626" }}
                >
                  <LogOut size={18} />
                </ListItemIcon>

                Déconnexion

              </MenuItem>

            </Menu>

          </Toolbar>

        </AppBar>

        {/* Contenu dynamique des pages */}

        <Box
          component="main"

          sx={{
            flexGrow: 1,

            p: {
              xs: 2,
              sm: 3,
              lg: 4,
            },
          }}
        >
          <Outlet />
        </Box>

        {/* Footer */}

        <Box
          component="footer"

          sx={{
            py: 2,
            px: 3,
            textAlign: "center",
            borderTop: "1px solid #E2E8F0",
          }}
        >

          <Typography
            variant="caption"
            color="text.secondary"
          >
            © 2026 TravelFlow — Votre compagnon de voyage.
          </Typography>

        </Box>

      </Box>

    </Box>
  );
}