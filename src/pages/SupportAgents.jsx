import { useEffect, useState } from "react";
import { Link } from "react-router";
import supportAgentService from "../services/supportAgentService";
import customerService from "../services/customerService";

function SupportAgents() {
    const [supportAgents, setSupportAgents] = useState([]);
    const [selectedAgent, setSelectedAgent] = useState(null);
    const [agentCustomers, setAgentCustomers] = useState([]);
    const [detailsLoading, setDetailsLoading] = useState(false);

    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const loadSupportAgents = async () => {
        try {
            setLoading(true);
            const response = await supportAgentService.getAll();
            setSupportAgents(response.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load support agents."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSupportAgents();
    }, []);

    const handleViewDetails = async (agent) => {
        setSelectedAgent(agent);
        setAgentCustomers([]);
        setDetailsLoading(true);
        setMessage("");

        try {
            const agentResponse = await supportAgentService.getById(agent.id);
            setSelectedAgent(agentResponse.data);

            const customersResponse =
                await customerService.getBySupportAgent(agent.id);

            setAgentCustomers(customersResponse.data);
        } catch (error) {
            setMessage(
                error.response?.data ||
                "Could not load support agent details."
            );
            setMessageType("error");
        } finally {
            setDetailsLoading(false);
        }
    };

    const clearForm = () => {
        setFirstName("");
        setLastName("");
        setEmail("");
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!firstName.trim() || !lastName.trim() || !email.trim()) {
            setMessage("Please fill in all support agent fields.");
            setMessageType("error");
            return;
        }

        const agentData = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim()
        };

        try {
            let response;

            if (editingId) {
                response = await supportAgentService.update(
                    editingId,
                    agentData
                );
            } else {
                response = await supportAgentService.create(agentData);
            }

            setMessage(response.data);
            setMessageType("success");

            clearForm();
            await loadSupportAgents();

            if (selectedAgent?.id === editingId && editingId) {
                setSelectedAgent(null);
                setAgentCustomers([]);
            }
        } catch (error) {
            setMessage(
                error.response?.data ||
                "The operation was not successful."
            );
            setMessageType("error");
        }
    };

    const handleEdit = (agent) => {
        setEditingId(agent.id);
        setFirstName(agent.firstName);
        setLastName(agent.lastName);
        setEmail(agent.email);
        setMessage("");
    };

    const handleCancelEdit = () => {
        clearForm();
        setMessage("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this support agent?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await supportAgentService.delete(id);

            setMessage(response.data);
            setMessageType("success");

            if (selectedAgent?.id === id) {
                setSelectedAgent(null);
                setAgentCustomers([]);
            }

            await loadSupportAgents();
        } catch (error) {
            setMessage(
                error.response?.data ||
                "Could not delete support agent."
            );
            setMessageType("error");
        }
    };

    const handleCloseDetails = () => {
        setSelectedAgent(null);
        setAgentCustomers([]);
    };

    return (
        <div className="page-content">
            <h1>Support Agents Management</h1>

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>
                    {editingId
                        ? "Edit Support Agent"
                        : "Add New Support Agent"}
                </h2>

                <input
                    type="text"
                    placeholder="Enter first name"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                />

                <input
                    type="text"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                />

                <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />

                <button type="submit">
                    {editingId
                        ? "Update Support Agent"
                        : "Add Support Agent"}
                </button>

                {editingId && (
                    <button
                        type="button"
                        className="cancel-button"
                        onClick={handleCancelEdit}
                    >
                        Cancel
                    </button>
                )}
            </form>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            {selectedAgent && (
                <div className="management-table">
                    <h2>Support Agent Details</h2>

                    {detailsLoading ? (
                        <p>Loading agent details...</p>
                    ) : (
                        <>
                            <p>
                                <strong>First Name:</strong>{" "}
                                {selectedAgent.firstName}
                            </p>

                            <p>
                                <strong>Last Name:</strong>{" "}
                                {selectedAgent.lastName}
                            </p>

                            <p>
                                <strong>Email:</strong>{" "}
                                {selectedAgent.email}
                            </p>

                            <h2>Customers Assigned to This Agent</h2>

                            {agentCustomers.length === 0 ? (
                                <p>
                                    No customers have complaints assigned to
                                    this support agent.
                                </p>
                            ) : (
                                <table>
                                    <thead>
                                        <tr>
                                            <th>First Name</th>
                                            <th>Last Name</th>
                                            <th>Account Number</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {agentCustomers.map((customer) => (
                                            <tr key={customer.id}>
                                                <td>{customer.firstName}</td>
                                                <td>{customer.lastName}</td>
                                                <td>{customer.accountNumber}</td>
                                                <td>{customer.email}</td>
                                                <td>{customer.phone}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </>
                    )}

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={handleCloseDetails}
                    >
                        Close Details
                    </button>
                </div>
            )}

            <div className="management-table">
                <h2>All Support Agents</h2>

                {loading ? (
                    <p>Loading support agents...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>First Name</th>
                                <th>Last Name</th>
                                <th>Email</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {supportAgents.length === 0 ? (
                                <tr>
                                    <td colSpan="4">
                                        No support agents found.
                                    </td>
                                </tr>
                            ) : (
                                supportAgents.map((agent) => (
                                    <tr key={agent.id}>
                                        <td>
    <Link to={`/support-agents/${agent.id}`}>
        {agent.firstName}
    </Link>
</td>
                                        <td>{agent.lastName}</td>
                                        <td>{agent.email}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleEdit(agent)
                                                }
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleViewDetails(agent)
                                                }
                                            >
                                                View Details
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() =>
                                                    handleDelete(agent.id)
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
                )}
            </div>
        </div>
    );
}

export default SupportAgents;
