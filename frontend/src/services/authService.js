import api from "./api";

const AUTH_URL = "/auth-service/api/auth";
const USERS_URL = "/auth-service/api/users";

const authService = {

  // Inscription
  register: async (data) => {
    const response = await api.post(
      `${AUTH_URL}/register`,
      data,
      { skipAuth: true }
    );

    return response.data;
  },

  // Connexion
  login: async (data) => {
    const response = await api.post(
      `${AUTH_URL}/login`,
      data,
      { skipAuth: true }
    );

    return response.data;
  },

  // Profil utilisateur connecté
  getProfile: async () => {
    const response = await api.get(`${AUTH_URL}/me`);

    return response.data;
  },

  // Consulter tous les utilisateurs : ADMIN
  getAllUsers: async () => {
    const response = await api.get(USERS_URL);

    return response.data;
  },

  // Consulter un utilisateur : ADMIN
  getUserById: async (id) => {
    const response = await api.get(`${USERS_URL}/${id}`);

    return response.data;
  },

  // Supprimer un utilisateur : ADMIN
  deleteUser: async (id) => {
    await api.delete(`${USERS_URL}/${id}`);
  },

  // Déconnexion locale
  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};

export default authService;