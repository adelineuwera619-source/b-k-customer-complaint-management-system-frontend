
import { useEffect, useState } from "react";
import complaintService from "../services/complaintService";

function Complaints() {
    const [complaints, setComplaints] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const loadComplaints = async () => {
        try {
            setLoading(true);
            const response = await complaintService.getAll();
            setComplaints(response.data);
            setMessage("");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load complaints."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    const handleFilter = async (event) => {
        event.preventDefault();

        if (!selectedStatus) {
            await loadComplaints();
            return;
        }

        try {
            setLoading(true);
            const response = await complaintService.getByStatus(selectedStatus);
            setComplaints(response.data);
            setMessage(`${response.data.length} complaint(s) found.`);
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not filter complaints."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComplaints();
    }, []);

    return (
        <div className="page-content">
            <h1>Complaints Management</h1>

            <form className="management-form" onSubmit={handleFilter}>
                <h2>Filter Complaints by Status</h2>

                <select
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                >
                    <option value="">All Complaints</option>
                    <option value="RECEIVED">Received</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="WITHDRAWN">Withdrawn</option>
                </select>

                <button type="submit">Filter Complaints</button>

                <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                        setSelectedStatus("");
                        loadComplaints();
                    }}
                >
                    Show All
                </button>
            </form>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {message}
                </p>
            )}

            <div className="management-table">
                <h2>Customer Complaints</h2>

                {loading ? (
                    <p>Loading complaints...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Complaint Date</th>
                                <th>Subject</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Customer</th>
                                <th>Support Agent</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaints.length === 0 ? (
                                <tr>
                                    <td colSpan="6">
                                        No complaints found.
                                    </td>
                                </tr>
                            ) : (
                                complaints.map((complaint) => (
                                    <tr key={complaint.id}>
                                        <td>{complaint.complaintDate}</td>
                                        <td>{complaint.subject}</td>
                                        <td>{complaint.priority}</td>
                                        <td>{complaint.status}</td>
                                        <td>
                                            {complaint.customer
                                                ? `${complaint.customer.firstName} ${complaint.customer.lastName}`
                                                : "Not assigned"}
                                        </td>
                                        <td>
                                            {complaint.supportAgent
                                                ? `${complaint.supportAgent.firstName} ${complaint.supportAgent.lastName}`
                                                : "Not assigned"}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Complaints;
