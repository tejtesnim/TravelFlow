import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ==========================================
// AUTHENTIFICATION
// ==========================================

import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";

// ==========================================
// PAGES D'ERREURS
// ==========================================

import Forbidden from "../pages/errors/Forbidden.jsx";
import NotFound from "../pages/errors/NotFound.jsx";

// ==========================================
// PROTECTION DES ROUTES
// ==========================================

import ProtectedRoute from "./ProtectedRoute.jsx";
import PublicRoute from "./PublicRoute.jsx";

// ==========================================
// LAYOUTS
// ==========================================

import UserLayout from "../layouts/UserLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";

// ==========================================
// PAGES UTILISATEUR
// ==========================================

import UserDashboard from "../pages/user/UserDashboard.jsx";
import Destinations from "../pages/user/Destinations.jsx";
import DestinationDetails from "../pages/user/DestinationDetails.jsx";
import CreateItinerary from "../pages/user/CreateItinerary.jsx";
import MyItineraries from "../pages/user/MyItineraries.jsx";
import EditItinerary from "../pages/user/EditItinerary.jsx";
import Notifications from "../pages/user/Notifications.jsx";
import Profile from "../pages/user/Profile.jsx";

// ==========================================
// PAGES ADMINISTRATEUR
// ==========================================

import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import ManageDestinations from "../pages/admin/ManageDestinations.jsx";
import ManageUsers from "../pages/admin/ManageUsers.jsx";
import ManageItineraries from "../pages/admin/ManageItineraries.jsx";
import ManageNotifications from "../pages/admin/ManageNotifications.jsx";

// ==========================================
// CONTEXTE ET COMPOSANTS
// ==========================================

import { useAuth } from "../context/AuthContext.jsx";

import LoadingSpinner from "../components/common/LoadingSpinner.jsx";

// ==========================================
// REDIRECTION AUTOMATIQUE
// ==========================================

function HomeRedirect() {

  const {
    user,
    loading,
    isAuthenticated,
  } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={
        user.role === "ADMIN"
          ? "/admin/dashboard"
          : "/user/dashboard"
      }
      replace
    />
  );
}

// ==========================================
// ROUTES PRINCIPALES
// ==========================================

export default function AppRoutes() {

  return (

    <Routes>

      {/* ACCUEIL */}

      <Route
        path="/"
        element={<HomeRedirect />}
      />

      {/* ROUTES PUBLIQUES */}

      <Route element={<PublicRoute />}>

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

      </Route>

      {/* ESPACE UTILISATEUR */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["USER"]} />
        }
      >

        <Route
          path="/user"
          element={<UserLayout />}
        >

          <Route
            index
            element={
              <Navigate to="dashboard" replace />
            }
          />

          <Route
            path="dashboard"
            element={<UserDashboard />}
          />

          <Route
            path="destinations"
            element={<Destinations />}
          />

          <Route
            path="destinations/:id"
            element={<DestinationDetails />}
          />

          <Route
            path="itineraries"
            element={<MyItineraries />}
          />

          <Route
            path="itineraries/create"
            element={<CreateItinerary />}
          />

          <Route
            path="itineraries/:id/edit"
            element={<EditItinerary />}
          />

          <Route
            path="notifications"
            element={<Notifications />}
          />

          <Route
            path="profile"
            element={<Profile />}
          />

        </Route>

      </Route>

      {/* ESPACE ADMINISTRATEUR */}

      <Route
        element={
          <ProtectedRoute allowedRoles={["ADMIN"]} />
        }
      >

        <Route
          path="/admin"
          element={<AdminLayout />}
        >

          <Route
            index
            element={
              <Navigate to="dashboard" replace />
            }
          />

          <Route
            path="dashboard"
            element={<AdminDashboard />}
          />

          <Route
            path="destinations"
            element={<ManageDestinations />}
          />

          <Route
            path="users"
            element={<ManageUsers />}
          />

          <Route
            path="itineraries"
            element={<ManageItineraries />}
          />

          <Route
            path="notifications"
            element={<ManageNotifications />}
          />

        </Route>

      </Route>

      {/* PAGES D'ERREURS */}

      <Route
        path="/403"
        element={<Forbidden />}
      />

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
}