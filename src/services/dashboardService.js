
import api from "../api/api";

const dashboardService = {
    getSummary: () => api.get("/dashboard/summary")
};

export default dashboardService;
