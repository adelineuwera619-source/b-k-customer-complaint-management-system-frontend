
import { useEffect, useState } from "react";
import supportAgentService from "../services/supportAgentService";

function SupportAgents() {
    const [supportAgents, setSupportAgents] = useState([]);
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

    const clearForm = () => {
        setFirstName("");
        setLastName("");
        setEmail("");
        setEditingId(null);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !email.trim()
        ) {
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

            await loadSupportAgents();
        } catch (error) {
            setMessage(
                error.response?.data ||
                "Could not delete support agent."
            );
            setMessageType("error");
        }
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
                    onChange={(event) =>
                        setFirstName(event.target.value)
                    }
                />

                <input
                    type="text"
                    placeholder="Enter last name"
                    value={lastName}
                    onChange={(event) =>
                        setLastName(event.target.value)
                    }
                />

                <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(event) =>
                        setEmail(event.target.value)
                    }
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
                                        <td>{agent.firstName}</td>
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
