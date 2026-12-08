
import { useEffect, useState } from "react";
import dashboardService from "../services/dashboardService";

function Dashboard() {
    const [summary, setSummary] = useState({});
    const [complaints, setComplaints] = useState([]);
    const [start, setStart] = useState("");
    const [end, setEnd] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadSummary();
    }, []);

    const loadSummary = async () => {
        try {
            const response = await dashboardService.getSummary();
            setSummary(response.data);
        } catch (error) {
            setMessage("Could not load dashboard information.");
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();

        if (!start || !end) {
            setMessage("Please select both dates.");
            return;
        }

        if (start > end) {
            setMessage("Start date cannot be after end date.");
            return;
        }

        try {
            setLoading(true);
            setMessage("");

            const response = await dashboardService.getComplaintsBetweenDates(start, end);
            setComplaints(response.data);

            setMessage(
                response.data.length === 0
                    ? "No complaints found for these dates."
                    : "Complaints loaded successfully."
            );
        } catch (error) {
            setMessage(error.response?.data || "Could not load complaints.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="dashboard">
            <h2>Dashboard</h2>

            <div className="dashboard-grid">
                <div className="dashboard-card">
                    <h3>Total Customers</h3>
                    <p>{summary.customers ?? 0}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Support Agents</h3>
                    <p>{summary.supportAgents ?? 0}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Free Service Desks</h3>
                    <p>{summary.freeServiceDesks ?? 0}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Complaints Today</h3>
                    <p>{summary.complaintsToday ?? 0}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Received Complaints</h3>
                    <p>{summary.received ?? 0}</p>
                </div>

                <div className="dashboard-card">
                    <h3>Resolution Actions</h3>
                    <p>{summary.resolutionActions ?? 0}</p>
                </div>
            </div>

            <h3>Search Complaints by Date</h3>

            <form className="date-filter-form" onSubmit={handleSearch}>
                <label>
                    Start Date
                    <input
                        type="date"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                    />
                </label>

                <label>
                    End Date
                    <input
                        type="date"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                    />
                </label>

                <button type="submit" disabled={loading}>
                    {loading ? "Searching..." : "Search"}
                </button>
            </form>

            {message && <p>{message}</p>}

            {complaints.length > 0 && (
                <table className="dashboard-table">
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Subject</th>
                            <th>Priority</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {complaints.map((complaint) => (
                            <tr key={complaint.id}>
                                <td>{complaint.complaintDate}</td>
                                <td>{complaint.subject}</td>
                                <td>{complaint.priority}</td>
                                <td>{complaint.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default Dashboard;
