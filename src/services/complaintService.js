
import api from "../api/api";

const complaintService = {
    getAll: () => api.get("/complaints/all"),

    getById: (id) => api.get(`/complaints/${id}`),

    create: (data) => api.post("/complaints/save", data),

    update: (id, data) =>
        api.put(`/complaints/update/${id}`, data),

    delete: (id) =>
        api.delete(`/complaints/delete/${id}`)
};

export default complaintService;
