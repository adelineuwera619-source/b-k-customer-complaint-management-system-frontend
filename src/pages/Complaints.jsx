
import { useEffect, useState } from "react";
import { Link } from "react-router";
import complaintService from "../services/complaintService";
import dashboardService from "../services/dashboardService";
function Complaints() {
    const [complaints, setComplaints] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState("");
    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const loadComplaints = async () => {
        try {
            const response = selectedStatus
                ? await complaintService.getByStatus(selectedStatus)
                : await complaintService.getAll();

            setComplaints(response.data);
        } catch (error) {
            setMessage(error.response?.data || "Could not load complaints.");
            setMessageType("error");
        }
    };

    const handleFilter = async (status) => {
        setSelectedStatus(status);

        try {
            const response = status
                ? await complaintService.getByStatus(status)
                : await complaintService.getAll();

            setComplaints(response.data);
        } catch (error) {
            setMessage(error.response?.data || "Could not filter complaints.");
            setMessageType("error");
        }
    };
    const handleDateFilter = async () => {
    if (!startDate || !endDate) {
        setMessage("Please select both dates.");
        setMessageType("error");
        return;
    }

    if (startDate > endDate) {
        setMessage("From date cannot be after To date.");
        setMessageType("error");
        return;
    }

    try {
        const response = await dashboardService.getComplaintsBetweenDates(
            startDate,
            endDate
        );

        setComplaints(response.data);
        setMessage("Complaints filtered successfully.");
        setMessageType("success");
    } catch (error) {
        setMessage(
            error.response?.data || "Could not filter complaints by date."
        );
        setMessageType("error");
    }
};

    const handleStatusChange = async (id, status) => {
        try {
            const response = await complaintService.updateStatus(id, status);

            setMessage(response.data);
            setMessageType("success");

            await loadComplaints();

            if (selectedComplaint?.id === id) {
                const updated = await complaintService.getById(id);
                setSelectedComplaint(updated.data);
            }
        } catch (error) {
            setMessage(error.response?.data || "Could not update complaint status.");
            setMessageType("error");
        }
    };

    const handleDeleteComplaint = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this complaint?"
        );

        if (!confirmed) return;

        try {
            const response = await complaintService.delete(id);

            if (selectedComplaint?.id === id) {
                setSelectedComplaint(null);
            }

            await loadComplaints();

            setMessage(response.data);
            setMessageType("success");
        } catch (error) {
            setMessage(error.response?.data || "Could not delete complaint.");
            setMessageType("error");
        }
    };

    const handleViewDetails = async (id) => {
        try {
            const response = await complaintService.getById(id);

            setSelectedComplaint(response.data);
            setMessage("");
            setMessageType("");
        } catch (error) {
            setMessage(error.response?.data || "Could not load complaint details.");
            setMessageType("error");
        }
    };

    useEffect(() => {
        loadComplaints();
    }, [selectedStatus]);

    return (
        <div className="management-page">
            <h2>Complaint Management</h2>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            <section className="management-section">
                <h3>Create New Complaint</h3>
                <Link to="/complaints/new">
                    Create Complaint
                </Link>
            </section>

            {selectedComplaint && (
                <section className="management-section">
                    <h3>Complaint Details</h3>

                    <p>
                        <strong>Subject:</strong> {selectedComplaint.subject}
                    </p>
                    <p>
                        <strong>Date:</strong> {selectedComplaint.complaintDate}
                    </p>
                    <p>
                        <strong>Priority:</strong> {selectedComplaint.priority}
                    </p>
                    <p>
                        <strong>Status:</strong> {selectedComplaint.status}
                    </p>
                    <p>
                        <strong>Customer:</strong>{" "}
                        {selectedComplaint.customer?.firstName}{" "}
                        {selectedComplaint.customer?.lastName}
                    </p>
                    <p>
                        <strong>Support Agent:</strong>{" "}
                        {selectedComplaint.supportAgent?.firstName}{" "}
                        {selectedComplaint.supportAgent?.lastName}
                    </p>

                    <button
                        type="button"
                        onClick={() => setSelectedComplaint(null)}
                    >
                        Close Details
                    </button>
                </section>
            )}

            <section className="management-section">
                <h3>All Complaints</h3>
                <div>
    <label>From:</label>
    <input
        type="date"
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
    />

    <label>To:</label>
    <input
        type="date"
        value={endDate}
        onChange={(event) => setEndDate(event.target.value)}
    />

    <button type="button" onClick={handleDateFilter}>
        Show
    </button>
</div>
                <label>Filter by Status</label>
                <select
                    value={selectedStatus}
                    onChange={(event) => handleFilter(event.target.value)}
                >
                    <option value="">All Complaints</option>
                    <option value="RECEIVED">RECEIVED</option>
                    <option value="IN_PROGRESS">IN_PROGRESS</option>
                    <option value="RESOLVED">RESOLVED</option>
                    <option value="WITHDRAWN">WITHDRAWN</option>
                </select>

                <div className="table-container">
                    <table className="management-table">
                        <thead>
                            <tr>
                                <th>Subject</th>
                                <th>Date</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Customer</th>
                                <th>Support Agent</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaints.length === 0 ? (
                                <tr>
                                    <td colSpan="7">No complaints found.</td>
                                </tr>
                            ) : (
                                complaints.map((complaint) => (
                                    <tr key={complaint.id}>
                                        <td>{complaint.subject}</td>
                                        <td>
                                            <Link to={`/complaints/${complaint.id}`}>
                                                {complaint.complaintDate}
                                            </Link>
                                        </td>
                                        <td>{complaint.priority}</td>
                                        <td>
                                            <select
                                                value={complaint.status}
                                                onChange={(event) =>
                                                    handleStatusChange(
                                                        complaint.id,
                                                        event.target.value
                                                    )
                                                }
                                            >
                                                <option value="RECEIVED">RECEIVED</option>
                                                <option value="IN_PROGRESS">IN_PROGRESS</option>
                                                <option value="RESOLVED">RESOLVED</option>
                                                <option value="WITHDRAWN">WITHDRAWN</option>
                                            </select>
                                        </td>
                                        <td>
                                            {complaint.customer?.firstName}{" "}
                                            {complaint.customer?.lastName}
                                        </td>
                                        <td>
                                            {complaint.supportAgent?.firstName}{" "}
                                            {complaint.supportAgent?.lastName}
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleViewDetails(complaint.id)
                                                }
                                            >
                                                View Details
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleDeleteComplaint(complaint.id)
                                                }
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

export default Complaints;
