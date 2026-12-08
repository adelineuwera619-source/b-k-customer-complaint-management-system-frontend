
import { useEffect, useState } from "react";
import complaintService from "../services/complaintService";
import customerService from "../services/customerService";
import supportAgentService from "../services/supportAgentService";
import resolutionActionService from "../services/resolutionActionService";
import { Link } from "react-router";

function Complaints() {
    const [complaints, setComplaints] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [agents, setAgents] = useState([]);

    const [selectedStatus, setSelectedStatus] = useState("");

    const [complaintDate, setComplaintDate] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("MEDIUM");
    const [customerId, setCustomerId] = useState("");
    const [supportAgentId, setSupportAgentId] = useState("");

    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const [actionTaken, setActionTaken] = useState("");
    const [explanation, setExplanation] = useState("");
    const [refundAmount, setRefundAmount] = useState(0);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);
    const [savingAction, setSavingAction] = useState(false);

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

    const loadFormData = async () => {
        try {
            const [customerResponse, agentResponse] = await Promise.all([
                customerService.getAll(),
                supportAgentService.getAll()
            ]);

            setCustomers(customerResponse.data);
            setAgents(agentResponse.data);
        } catch (error) {
            setMessage(error.response?.data || "Could not load customers and support agents.");
            setMessageType("error");
        }
    };

    const handleCreateComplaint = async (event) => {
        event.preventDefault();

        if (!complaintDate || !subject.trim() || !customerId || !supportAgentId) {
            setMessage("Please complete all complaint fields.");
            setMessageType("error");
            return;
        }

        const complaintData = {
            complaintDate,
            subject: subject.trim(),
            priority,
            customer: { id: customerId },
            supportAgent: { id: supportAgentId }
        };

        try {
            setLoading(true);

            const response = await complaintService.create(complaintData);

            setMessage(response.data);
            setMessageType("success");

            setComplaintDate("");
            setSubject("");
            setPriority("MEDIUM");
            setCustomerId("");
            setSupportAgentId("");

            await loadComplaints();
        } catch (error) {
            setMessage(error.response?.data || "Could not create complaint.");
            setMessageType("error");
        } finally {
            setLoading(false);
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

            setMessage(response.data);
            setMessageType("success");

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

    const handleSaveResolutionAction = async (event) => {
        event.preventDefault();

        if (!selectedComplaint || !actionTaken.trim() || !explanation.trim()) {
            setMessage("Please complete all resolution action fields.");
            setMessageType("error");
            return;
        }

        if (Number(refundAmount) < 0 || !Number.isFinite(Number(refundAmount))) {
            setMessage("Refund amount must be zero or greater.");
            setMessageType("error");
            return;
        }

        try {
            setSavingAction(true);

            const actionData = {
                actionTaken: actionTaken.trim(),
                explanation: explanation.trim(),
                refundAmount: Number(refundAmount)
            };

            const response = await resolutionActionService.create(
                selectedComplaint.id,
                actionData
            );

            setMessage(response.data);
            setMessageType("success");

            setActionTaken("");
            setExplanation("");
            setRefundAmount(0);
        } catch (error) {
            setMessage(error.response?.data || "Could not save resolution action.");
            setMessageType("error");
        } finally {
            setSavingAction(false);
        }
    };

    useEffect(() => {
        loadFormData();
    }, []);

    useEffect(() => {
        loadComplaints();
    }, [selectedStatus]);

    return (
        <div className="management-page">
            <h2>Complaint Management</h2>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {message}
                </p>
            )}

            <section className="management-section">
                <h3>Create New Complaint</h3>

                <form className="management-form" onSubmit={handleCreateComplaint}>
                    <label>Complaint Date</label>
                    <input
                        type="date"
                        value={complaintDate}
                        min={new Date().toISOString().split("T")[0]}
                        onChange={(event) => setComplaintDate(event.target.value)}
                    />

                    <label>Subject</label>
                    <input
                        type="text"
                        value={subject}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder="Enter complaint subject"
                    />

                    <label>Priority</label>
                    <select
                        value={priority}
                        onChange={(event) => setPriority(event.target.value)}
                    >
                        <option value="LOW">LOW</option>
                        <option value="MEDIUM">MEDIUM</option>
                        <option value="HIGH">HIGH</option>
                    </select>

                    <label>Customer</label>
                    <select
                        value={customerId}
                        onChange={(event) => setCustomerId(event.target.value)}
                    >
                        <option value="">Select Customer</option>
                        {customers.map((customer) => (
                            <option key={customer.id} value={customer.id}>
                                {customer.firstName} {customer.lastName} - {customer.accountNumber}
                            </option>
                        ))}
                    </select>

                    <label>Support Agent</label>
                    <select
                        value={supportAgentId}
                        onChange={(event) => setSupportAgentId(event.target.value)}
                    >
                        <option value="">Select Support Agent</option>
                        {agents.map((agent) => (
                            <option key={agent.id} value={agent.id}>
                                {agent.firstName} {agent.lastName}
                            </option>
                        ))}
                    </select>

                    <button type="submit" disabled={loading}>
                        {loading ? "Saving..." : "Create Complaint"}
                    </button>
                </form>
            </section>

            {selectedComplaint && (
                <section className="management-section">
                    <h3>Complaint Details</h3>

                    <p><strong>Subject:</strong> {selectedComplaint.subject}</p>
                    <p><strong>Date:</strong> {selectedComplaint.complaintDate}</p>
                    <p><strong>Priority:</strong> {selectedComplaint.priority}</p>
                    <p><strong>Status:</strong> {selectedComplaint.status}</p>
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

                    {selectedComplaint.status === "RESOLVED" && (
                        <div>
                            <h3>Record Resolution Action</h3>

                            <form
                                className="management-form"
                                onSubmit={handleSaveResolutionAction}
                            >
                                <label>Action Taken</label>
                                <input
                                    type="text"
                                    value={actionTaken}
                                    onChange={(event) => setActionTaken(event.target.value)}
                                    placeholder="Enter action taken"
                                />

                                <label>Explanation</label>
                                <textarea
                                    value={explanation}
                                    onChange={(event) => setExplanation(event.target.value)}
                                    placeholder="Explain how the complaint was resolved"
                                />

                                <label>Refund Amount</label>
                                <input
                                    type="number"
                                    min="0"
                                    value={refundAmount}
                                    onChange={(event) => setRefundAmount(event.target.value)}
                                />

                                <button type="submit" disabled={savingAction}>
                                    {savingAction ? "Saving..." : "Save Resolution Action"}
                                </button>
                            </form>
                        </div>
                    )}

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
                                                onClick={() => handleViewDetails(complaint.id)}
                                            >
                                                View Details
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDeleteComplaint(complaint.id)}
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
