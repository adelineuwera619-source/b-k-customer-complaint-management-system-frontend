
import api from "../api/api";

const serviceDeskService = {
    getAll: () => api.get("/service-desks/all"),

    getFree: () => api.get("/service-desks/free"),

    getById: (id) => api.get(`/service-desks/${id}`),

    create: (data) => api.post("/service-desks/save", data),

    update: (id, data) => api.put(`/service-desks/update/${id}`, data),

    delete: (id) => api.delete(`/service-desks/delete/${id}`)
};

export default serviceDeskService;
