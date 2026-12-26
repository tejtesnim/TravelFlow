import api from "./api";

const BASE_URL = "/destination-service/api/destinations";

const destinationService = {

  // Consulter toutes les destinations
  getAll: async () => {
    const response = await api.get(BASE_URL);
    return response.data;
  },

  // Consulter une destination
  getById: async (id) => {
    const response = await api.get(`${BASE_URL}/${id}`);
    return response.data;
  },

  // Rechercher par pays
  getByCountry: async (country) => {
    const response = await api.get(`${BASE_URL}/country`, {
      params: { country },
    });

    return response.data;
  },

  // Rechercher par nom
  search: async (name) => {
    const response = await api.get(`${BASE_URL}/search`, {
      params: { name },
    });

    return response.data;
  },

  // Ajouter une destination : ADMIN
  create: async (data) => {
    const response = await api.post(BASE_URL, data);
    return response.data;
  },

  // Modifier une destination : ADMIN
  update: async (id, data) => {
    const response = await api.put(`${BASE_URL}/${id}`, data);
    return response.data;
  },

  // Supprimer une destination : ADMIN
  delete: async (id) => {
    await api.delete(`${BASE_URL}/${id}`);
  },
};

export default destinationService;