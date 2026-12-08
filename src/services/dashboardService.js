
import api from "../api/api";

const dashboardService = {
    getSummary: () => api.get("/dashboard/summary"),
    getComplaintsBetweenDates: (start, end) =>
        api.get("/complaints/between", {
            params: { start, end }
        })
};

export default dashboardService;
