
import api from "../api/api";

const supportAgentService = {
    getAll: () => api.get("/support-agents/all"),

    getById: (id) => api.get(`/support-agents/${id}`),

    getByComplaintType: (complaintTypeId) =>
        api.get("/support-agents/bycomplaint-type", {
            params: { complaintTypeId }
        }),

    create: (data) => api.post("/support-agents/save", data),

    update: (id, data) =>
        api.put(`/support-agents/update/${id}`, data),

    delete: (id) =>
        api.delete(`/support-agents/delete/${id}`),

    assignComplaintType: (supportAgentId, complaintTypeId) =>
        api.put(
            `/support-agents/${supportAgentId}/complaint-types/${complaintTypeId}`
        ),

    changeServiceDesk: (supportAgentId, serviceDeskId) =>
        api.patch(
            `/support-agents/${supportAgentId}/service-desk`,
            { serviceDeskId }
        )
};

export default supportAgentService;
