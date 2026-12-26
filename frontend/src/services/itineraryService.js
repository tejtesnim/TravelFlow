import api from "./api";

const BASE_URL = "/itinerary-service/api/itineraries";

const itineraryService = {

  // Consulter tous les itineraires : ADMIN
  getAll: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  // Consulter mes itineraires
  getMyItineraries: async () => {
    const response = await api.get(`${BASE_URL}/me`);
    return response.data;
  },

  // Consulter un itineraire
  getById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Consulter les itineraires par utilisateur
  getByUserId: async (userId) => {
    const response = await api.get(
      `${BASE_URL}/user/${userId}`
    );

    return response.data;
  },

  // Consulter les itineraires par destination : ADMIN
  getByDestinationId: async (destinationId) => {
    const response = await api.get(
      `${BASE_URL}/destination/${destinationId}`
    );

    return response.data;
  },

  // Creer un itineraire
  create: async (data) => {
    const response = await api.post(BASE_URL, {
      destinationId: Number(data.destinationId),
      startDate: data.startDate,
      endDate: data.endDate,
    });

    return response.data;
  },

  // Modifier un itineraire
  update: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, {
      destinationId: Number(data.destinationId),
      startDate: data.startDate,
      endDate: data.endDate,
    });

    return response.data;
  },

  // Supprimer un itineraire
  delete: async (id) => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default itineraryService;