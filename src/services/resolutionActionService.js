
import api from "../api/api";

const resolutionActionService = {
    getByCustomerAccount: (accountNumber) =>
        api.get(`/resolutionactions/customer/${accountNumber}`),

    getById: (id) =>
        api.get(`/resolutionactions/${id}`),

    create: (data) =>
        api.post("/resolutionactions/save", data),

    delete: (id) =>
        api.delete(`/resolutionactions/delete/${id}`)
};

export default resolutionActionService;
