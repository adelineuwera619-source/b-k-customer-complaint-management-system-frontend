
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import complaintService from "../services/complaintService";
import customerService from "../services/customerService";
import supportAgentService from "../services/supportAgentService";

function NewComplaint() {
    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [agents, setAgents] = useState([]);

    const [complaintDate, setComplaintDate] = useState("");
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState("MEDIUM");
    const [customerId, setCustomerId] = useState("");
    const [supportAgentId, setSupportAgentId] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadFormData = async () => {
            try {
                const [customerResponse, agentResponse] = await Promise.all([
                    customerService.getAll(),
                    supportAgentService.getAll()
                ]);

                setCustomers(customerResponse.data);
                setAgents(agentResponse.data);
            } catch (error) {
                setMessage(
                    error.response?.data ||
                    "Could not load customers and support agents."
                );
                setMessageType("error");
            }
        };

        loadFormData();
    }, []);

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

            await complaintService.create(complaintData);

            navigate("/complaints");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not create complaint."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="management-page">
            <h2>Create New Complaint</h2>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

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

            <p>
                <Link to="/complaints">Back to Complaints</Link>
            </p>
        </div>
    );
}

export default NewComplaint;
