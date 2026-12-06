
import { useEffect, useState } from "react";
import complaintTypeService from "../services/complaintTypeService";

function ComplaintTypes() {
    const [complaintTypes, setComplaintTypes] = useState([]);
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const loadComplaintTypes = async () => {
        try {
            setLoading(true);
            const response = await complaintTypeService.getAll();
            setComplaintTypes(response.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load complaint types."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComplaintTypes();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!name.trim()) {
            setMessage("Please enter a complaint type name.");
            setMessageType("error");
            return;
        }

        try {
            let response;

            if (editingId) {
                response = await complaintTypeService.update(editingId, {
                    name: name.trim()
                });
            } else {
                response = await complaintTypeService.create({
                    name: name.trim()
                });
            }

            setMessage(response.data);
            setMessageType("success");
            setName("");
            setEditingId(null);
            await loadComplaintTypes();
        } catch (error) {
            setMessage(
                error.response?.data || "The operation was not successful."
            );
            setMessageType("error");
        }
    };

    const handleEdit = (complaintType) => {
        setEditingId(complaintType.id);
        setName(complaintType.name);
        setMessage("");
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setName("");
        setMessage("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this complaint type?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await complaintTypeService.delete(id);
            setMessage(response.data);
            setMessageType("success");
            await loadComplaintTypes();
        } catch (error) {
            setMessage(
                error.response?.data || "Could not delete complaint type."
            );
            setMessageType("error");
        }
    };

    return (
        <div className="page-content">
            <h1>Complaint Types Management</h1>

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>{editingId ? "Edit Complaint Type" : "Add Complaint Type"}</h2>

                <input
                    type="text"
                    placeholder="Enter complaint type name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />

                <button type="submit">
                    {editingId ? "Update Complaint Type" : "Add Complaint Type"}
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
                <h2>All Complaint Types</h2>

                {loading ? (
                    <p>Loading complaint types...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Complaint Type Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {complaintTypes.length === 0 ? (
                                <tr>
                                    <td colSpan="2">No complaint types found.</td>
                                </tr>
                            ) : (
                                complaintTypes.map((complaintType) => (
                                    <tr key={complaintType.id}>
                                        <td>{complaintType.name}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(complaintType)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() =>
                                                    handleDelete(complaintType.id)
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

export default ComplaintTypes;
