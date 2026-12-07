
import api from "../api/api";

const complaintService = {
    getAll: () => api.get("/complaints/all"),

    getByStatus: (status) =>
        api.get("/complaints/bystatus", {
            params: { status }
        }),

    getById: (id) => api.get(`/complaints/${id}`),

    create: (data) => api.post("/complaints/save", data),

    update: (id, data) =>
        api.put(`/complaints/update/${id}`, data),

    delete: (id) =>
    api.delete(`/complaints/delete/${id}`),

updateStatus: (id, status) =>
    api.patch(`/complaints/${id}/status`, null, {
        params: { status }
    })
};

export default complaintService;
