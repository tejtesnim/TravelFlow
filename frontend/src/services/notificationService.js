import api from "./api.js";

const BASE_URL =
  "/notification-service/api/notifications";

const notificationService = {

  // Toutes les notifications : ADMIN
  getAll: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  // Mes notifications
  getMyNotifications: async () => {
    const response = await api.get(`${BASE_URL}/me`);
    return response.data;
  },

  // Consulter une notification
  getById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Mes notifications non lues
  getMyUnreadNotifications: async () => {
    const response = await api.get(
      `${BASE_URL}/me/unread`
    );

    return response.data;
  },

  // Nombre de notifications non lues
  getUnreadCount: async () => {
    const response = await api.get(
      `${BASE_URL}/me/unread/count`
    );

    return response.data.count;
  },

  // Marquer une notification comme lue
  markAsRead: async (id) => {
    const response = await api.patch(
      `${BASE_URL}/${id}/read`
    );

    return response.data;
  },

  // Marquer toutes mes notifications comme lues
  markAllAsRead: async () => {
    await api.patch(`${BASE_URL}/me/read-all`);
  },

  // Notifications par utilisateur
  getByUserId: async (userId) => {
    const response = await api.get(
      `${BASE_URL}/user/${userId}`
    );

    return response.data;
  },

  // Supprimer une notification
  delete: async (id) => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default notificationService;