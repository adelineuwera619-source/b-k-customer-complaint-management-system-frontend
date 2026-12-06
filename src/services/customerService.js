
import api from "../api/api";

const customerService = {
    getAll: () => api.get("/customers/all"),

    getById: (id) => api.get(`/customers/${id}`),

    searchByLastName: (lastName) =>
        api.get("/customers/by-lastname", {
            params: { lastName }
        }),

    getBySupportAgent: (supportAgentId) =>
        api.get(`/customers/ofsupportagent/${supportAgentId}`),

    create: (data) => api.post("/customers/save", data),

    update: (id, data) => api.put(`/customers/update/${id}`, data),

    delete: (id) => api.delete(`/customers/delete/${id}`)
};

export default customerService;
