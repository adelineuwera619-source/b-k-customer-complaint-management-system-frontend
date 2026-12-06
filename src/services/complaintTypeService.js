
import api from "../api/api";

const complaintTypeService = {
    getAll: () => api.get("/complainttypes/all"),

    getUnused: () => api.get("/complainttypes/unused"),

    getById: (id) => api.get(`/complainttypes/${id}`),

    create: (data) => api.post("/complainttypes/save", data),

    update: (id, data) => api.put(`/complainttypes/update/${id}`, data),

    delete: (id) => api.delete(`/complainttypes/delete/${id}`)
};

export default complaintTypeService;
