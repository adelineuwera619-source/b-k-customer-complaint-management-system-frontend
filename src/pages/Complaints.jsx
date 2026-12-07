
import { useEffect, useState } from "react";
import complaintService from "../services/complaintService";
import customerService from "../services/customerService";
import supportAgentService from "../services/supportAgentService";

function Complaints() {
    const [complaints, setComplaints] = useState([]);
    const [selectedStatus, setSelectedStatus] = useState("");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const [customers, setCustomers] = useState([]);
    const [agents, setAgents] = useState([]);

    const [complaintDate, setComplaintDate] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("MEDIUM");
    const [customerId, setCustomerId] = useState("");
    const [supportAgentId, setSupportAgentId] = useState("");
    const [creating, setCreating] = useState(false);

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

const handleCreateComplaint = async (event) => {
    event.preventDefault();

    if (!complaintDate || !subject.trim() || !customerId || !supportAgentId) {
        setMessage("Please complete all complaint fields.");
        setMessageType("error");
        return;
    }

    try {
        setCreating(true);

        const complaintData = {
            complaintDate,
            subject: subject.trim(),
            priority,
            customer: { id: customerId },
            supportAgent: { id: supportAgentId }
        };

        const response = await complaintService.create(complaintData);

        setMessage(response.data);
        setMessageType("success");

        setComplaintDate("");
        setSubject("");
        setPriority("MEDIUM");
        setCustomerId("");
        setSupportAgentId("");
        setSelectedStatus("");

        await loadComplaints();
    } catch (error) {
        setMessage(
            error.response?.data || "Could not create complaint."
        );
        setMessageType("error");
    } finally {
        setCreating(false);
    }
};
const handleStatusChange = async (id, status) => {
    try {
        const response = await complaintService.updateStatus(id, status);

        setMessage(response.data);
        setMessageType("success");

        await loadComplaints();
    } catch (error) {
        setMessage(
            error.response?.data || "Could not update complaint status."
        );
        setMessageType("error");
    }
};
const handleDeleteComplaint = async (id) => {
    const confirmed = window.confirm(
        "Are you sure you want to delete this complaint?"
    );

    if (!confirmed) {
        return;
    }

    try {
        const response = await complaintService.delete(id);

        setMessage(response.data);
        setMessageType("success");

        await loadComplaints();
    } catch (error) {
        setMessage(
            error.response?.data || "Could not delete complaint."
        );
        setMessageType("error");
    }
};
    useEffect(() => {
        const loadFormData = async () => {
            try {
                const customersResponse = await customerService.getAll();
                const agentsResponse = await supportAgentService.getAll();

                setCustomers(customersResponse.data);
                setAgents(agentsResponse.data);
            } catch (error) {
                setMessage(
                    error.response?.data ||
                    "Could not load customers and support agents."
                );
                setMessageType("error");
            }
        };

        loadComplaints();
        loadFormData();
    }, []);

    return (
        <div className="page-content">
            <h1>Complaints Management</h1>

<form className="management-form" onSubmit={handleCreateComplaint}>
    <h2>Create New Complaint</h2>

    <label>Complaint Date</label>
    <input
        type="date"
        value={complaintDate}
        min={new Date().toLocaleDateString("en-CA")}
        onChange={(event) => setComplaintDate(event.target.value)}
        required
    />

    <label>Complaint Subject</label>
    <input
        type="text"
        placeholder="Enter complaint subject"
        value={subject}
        onChange={(event) => setSubject(event.target.value)}
        required
    />

    <label>Priority</label>
    <select
        value={priority}
        onChange={(event) => setPriority(event.target.value)}
        required
    >
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
    </select>

    <label>Customer</label>
    <select
        value={customerId}
        onChange={(event) => setCustomerId(event.target.value)}
        required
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
        required
    >
        <option value="">Select Support Agent</option>
        {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
                {agent.firstName} {agent.lastName}
            </option>
        ))}
    </select>

    <button type="submit" disabled={creating}>
        {creating ? "Creating..." : "Create Complaint"}
    </button>
</form>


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
                                <th>Change Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaints.length === 0 ? (
                                <tr>
                                   <td colSpan="8">No complaints found.</td>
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
                                        <td>
    <select
        value={complaint.status}
        onChange={(event) =>
            handleStatusChange(complaint.id, event.target.value)
        }
    >
        <option value="RECEIVED">Received</option>
        <option value="IN_PROGRESS">In Progress</option>
        <option value="RESOLVED">Resolved</option>
        <option value="WITHDRAWN">Withdrawn</option>
    </select>
</td>
<td>
    <button
        type="button"
        className="delete-button"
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
                )}
            </div>
        </div>
    );
}

export default Complaints;
