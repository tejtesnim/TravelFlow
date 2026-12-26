import { useState } from "react";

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
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Menu,
  MenuItem,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from "@mui/material";

import {
  Plane,
  LayoutDashboard,
  Globe,
  Users,
  Route,
  Bell,
  ShieldCheck,
  LogOut,
  Menu as MenuIcon,
  ChevronDown,
  Settings,
} from "lucide-react";

import { toast } from "react-toastify";

import { useAuth } from "../context/AuthContext.jsx";

// ==========================================
// CONFIGURATION
// ==========================================

const DRAWER_WIDTH = 270;

const menuItems = [
  {
    label: "Tableau de bord",
    icon: LayoutDashboard,
    path: "/admin/dashboard",
  },
  {
    label: "Destinations",
    icon: Globe,
    path: "/admin/destinations",
  },
  {
    label: "Utilisateurs",
    icon: Users,
    path: "/admin/users",
  },
  {
    label: "Itinéraires",
    icon: Route,
    path: "/admin/itineraries",
  },
  {
    label: "Notifications",
    icon: Bell,
    path: "/admin/notifications",
  },
];

// ==========================================
// ADMIN LAYOUT
// ==========================================

export default function AdminLayout() {

  const navigate = useNavigate();

  const location = useLocation();

  const { user, logout } = useAuth();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [anchorEl, setAnchorEl] =
    useState(null);

  const [logoutDialog, setLogoutDialog] =
    useState(false);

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

  const openLogoutDialog = () => {

    setAnchorEl(null);

    setMobileOpen(false);

    setLogoutDialog(true);
  };

  const handleLogout = () => {

    setLogoutDialog(false);

    logout();

    toast.success(
      "Déconnexion réussie."
    );

    navigate("/login", {
      replace: true,
    });
  };

  // Initiales de l'administrateur

  const initials =
    user?.fullName
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((name) => name[0])
      .join("")
      .toUpperCase() || "AD";

  // Page actuelle

  const currentPage = menuItems.find(
    (item) =>
      location.pathname === item.path ||
      location.pathname.startsWith(
        item.path + "/"
      )
  );

  // ==========================================
  // SIDEBAR ADMINISTRATEUR
  // ==========================================

  const sidebar = (

    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#0F2942",
        color: "#FFFFFF",
        overflowY: "auto",
      }}
    >

      {/* Logo TravelFlow */}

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
            width: 48,
            height: 48,
            flexShrink: 0,
            borderRadius: "15px",
            backgroundColor: "#0891B2",
            display: "grid",
            placeItems: "center",
          }}
        >
          <Plane size={27} />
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
              letterSpacing: 1.2,
            }}
          >
            ADMINISTRATION
          </Typography>

        </Box>

      </Box>

      <Divider
        sx={{
          borderColor:
            "rgba(255,255,255,0.10)",
          mx: 2,
        }}
      />

      {/* Identification administrateur */}

      <Box
        sx={{
          mx: 2,
          mt: 3,
          p: 2,
          borderRadius: "16px",
          backgroundColor:
            "rgba(255,255,255,0.06)",
          border:
            "1px solid rgba(255,255,255,0.08)",
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >

          <Avatar
            sx={{
              width: 42,
              height: 42,
              backgroundColor: "#0891B2",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            {initials}
          </Avatar>

          <Box sx={{ minWidth: 0 }}>

            <Typography
              fontWeight={700}
              fontSize={13}
              noWrap
            >
              {user?.fullName ||
                "Administrateur"}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 0.5,
                color: "#67E8F9",
                mt: 0.5,
              }}
            >

              <ShieldCheck size={13} />

              <Typography fontSize={10}>
                Administrateur
              </Typography>

            </Box>

          </Box>

        </Box>

      </Box>

      {/* Titre du menu */}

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
        GESTION PRINCIPALE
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
                py: 1.6,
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
                  minWidth: 40,
                  color: "inherit",
                }}
              >
                <Icon size={21} />
              </ListItemIcon>

              <ListItemText
                primary={item.label}

                slotProps={{
                  primary: {
                    fontSize: 13,
                    fontWeight: selected
                      ? 700
                      : 500,
                  },
                }}
              />

            </ListItemButton>
          );
        })}

      </List>

      <Box sx={{ flexGrow: 1 }} />

      {/* Informations de l'espace */}

      <Box
        sx={{
          mx: 2,
          mb: 3,
          p: 2,
          borderRadius: "14px",
          backgroundColor:
            "rgba(8,145,178,0.12)",
        }}
      >

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "#67E8F9",
            mb: 1,
          }}
        >

          <ShieldCheck size={18} />

          <Typography
            fontSize={12}
            fontWeight={700}
          >
            Espace sécurisé
          </Typography>

        </Box>

        <Typography
          fontSize={11}
          sx={{
            color: "#94A3B8",
            lineHeight: 1.7,
          }}
        >
          Accès réservé aux comptes disposant
          du rôle ADMIN.
        </Typography>

      </Box>

      {/* Déconnexion */}

      <Box sx={{ px: 2, pb: 3 }}>

        <Divider
          sx={{
            borderColor:
              "rgba(255,255,255,0.10)",
            mb: 2,
          }}
        />

        <ListItemButton
          onClick={openLogoutDialog}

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
              minWidth: 40,
            }}
          >
            <LogOut size={20} />
          </ListItemIcon>

          <ListItemText
            primary="Déconnexion"
          />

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

        {/* ==================== TOPBAR ==================== */}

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
              gap: { xs: 1, sm: 2 },
            }}
          >

            {/* Bouton menu mobile */}

            <IconButton
              aria-label="Ouvrir le menu"

              onClick={() =>
                setMobileOpen(true)
              }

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

            <Box sx={{ minWidth: 0 }}>

              <Typography
                variant="h6"
                fontWeight={800}
                color="#0F2942"
                noWrap

                sx={{
                  fontSize: {
                    xs: 16,
                    sm: 20,
                  },
                }}
              >
                {currentPage?.label ||
                  "Administration"}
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
                Espace administrateur TravelFlow
              </Typography>

            </Box>

            <Box sx={{ flexGrow: 1 }} />

            {/* Badge administrateur */}

            <Chip
              icon={<ShieldCheck size={16} />}
              label="ADMIN"
              size="small"

              sx={{
                display: {
                  xs: "none",
                  sm: "inline-flex",
                },

                backgroundColor: "#ECFEFF",
                color: "#0E7490",
                fontWeight: 800,

                "& .MuiChip-icon": {
                  color: "#0891B2",
                },
              }}
            />

            {/* Accès aux notifications */}

            <IconButton
              aria-label="Gérer les notifications"

              onClick={() =>
                navigate("/admin/notifications")
              }
            >
              <Bell
                size={23}
                color="#475569"
              />
            </IconButton>

            <Divider
              orientation="vertical"
              flexItem
              sx={{ my: 2 }}
            />

            {/* Profil administrateur */}

            <Box
              component="button"
              type="button"

              onClick={(event) =>
                setAnchorEl(event.currentTarget)
              }

              aria-label="Menu administrateur"
              aria-haspopup="true"
              aria-expanded={Boolean(anchorEl)}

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
                  width: 43,
                  height: 43,
                  backgroundColor: "#CFFAFE",
                  color: "#0E7490",
                  fontWeight: 800,
                  fontSize: 15,
                }}
              >
                {initials}
              </Avatar>

              <Box
                sx={{
                  display: {
                    xs: "none",
                    lg: "block",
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
                  Administrateur
                </Typography>

              </Box>

              <ChevronDown
                size={17}
                color="#64748B"
              />

            </Box>

            {/* Menu administrateur */}

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}

              slotProps={{
                paper: {
                  sx: {
                    minWidth: 250,
                    mt: 1,
                    borderRadius: "14px",
                    boxShadow:
                      "0 10px 40px rgba(15,41,66,0.12)",
                  },
                },
              }}
            >

              <Box sx={{ px: 2, py: 1.5 }}>

                <Typography fontWeight={800}>
                  {user?.fullName}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"

                  sx={{
                    overflowWrap: "anywhere",
                  }}
                >
                  {user?.email}
                </Typography>

                <Box sx={{ mt: 1.5 }}>

                  <Chip
                    label="Administrateur"
                    size="small"
                    color="secondary"
                    variant="outlined"
                  />

                </Box>

              </Box>

              <Divider />

              <MenuItem
                onClick={() =>
                  handleNavigation(
                    "/admin/dashboard"
                  )
                }
              >

                <ListItemIcon>
                  <LayoutDashboard size={18} />
                </ListItemIcon>

                Tableau de bord

              </MenuItem>

              <MenuItem
                onClick={() =>
                  handleNavigation(
                    "/admin/users"
                  )
                }
              >

                <ListItemIcon>
                  <Settings size={18} />
                </ListItemIcon>

                Gestion des utilisateurs

              </MenuItem>

              <Divider />

              <MenuItem
                onClick={openLogoutDialog}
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

        {/* ==================== CONTENU ==================== */}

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

        {/* ==================== FOOTER ==================== */}

        <Box
          component="footer"

          sx={{
            py: 2.5,
            px: 3,
            textAlign: "center",
            borderTop: "1px solid #E2E8F0",
          }}
        >

          <Typography
            variant="caption"
            color="text.secondary"
          >
            © 2026 TravelFlow — Console
            d'administration.
          </Typography>

        </Box>

      </Box>

      {/* ==================== CONFIRMATION ==================== */}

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
            espace administrateur TravelFlow ?
          </DialogContentText>

        </DialogContent>

        <DialogActions sx={{ p: 3, gap: 1 }}>

          <Button
            variant="outlined"
            fullWidth
            onClick={() =>
              setLogoutDialog(false)
            }
          >
            Annuler
          </Button>

          <Button
            variant="contained"
            color="error"
            fullWidth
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