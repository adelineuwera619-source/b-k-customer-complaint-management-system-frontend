
import { useEffect, useState } from "react";
import serviceDeskService from "../services/serviceDeskService";

function ServiceDesks() {
    const [serviceDesks, setServiceDesks] = useState([]);
    const [freeDesks, setFreeDesks] = useState([]);
    const [deskNumber, setDeskNumber] = useState("");
    const [name, setName] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const loadServiceDesks = async () => {
        try {
            setLoading(true);

            const response = await serviceDeskService.getAll();
            setServiceDesks(response.data);

            const freeResponse = await serviceDeskService.getFree();
            setFreeDesks(freeResponse.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load service desks."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadServiceDesks();
    }, []);

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!deskNumber || !name.trim()) {
            setMessage("Please enter both desk number and desk name.");
            setMessageType("error");
            return;
        }

        const deskData = {
            deskNumber: Number(deskNumber),
            name: name.trim()
        };

        try {
            if (editingId) {
                await serviceDeskService.update(editingId, deskData);
                setMessage("Service desk updated successfully");
            } else {
                const response = await serviceDeskService.create(deskData);
                setMessage(response.data);
            }

            setMessageType("success");
            setDeskNumber("");
            setName("");
            setEditingId(null);

            await loadServiceDesks();
        } catch (error) {
            setMessage(
                error.response?.data || "The operation was not successful."
            );
            setMessageType("error");
        }
    };

    const handleEdit = (serviceDesk) => {
        setEditingId(serviceDesk.id);
        setDeskNumber(String(serviceDesk.deskNumber));
        setName(serviceDesk.name);
        setMessage("");
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setDeskNumber("");
        setName("");
        setMessage("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this service desk?"
        );

        if (!confirmed) {
            return;
        }

        try {
            const response = await serviceDeskService.delete(id);
            setMessage(response.data);
            setMessageType("success");
            await loadServiceDesks();
        } catch (error) {
            setMessage(
                error.response?.data || "Could not delete service desk."
            );
            setMessageType("error");
        }
    };

    return (
        <div className="page-content">
            <h1>Service Desks Management</h1>

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>{editingId ? "Edit Service Desk" : "Add Service Desk"}</h2>

                <input
                    type="number"
                    placeholder="Enter desk number"
                    value={deskNumber}
                    onChange={(event) => setDeskNumber(event.target.value)}
                />

                <input
                    type="text"
                    placeholder="Enter desk name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />

                <button type="submit">
                    {editingId ? "Update Service Desk" : "Add Service Desk"}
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
                <h2>All Service Desks</h2>

                {loading ? (
                    <p>Loading service desks...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Desk Number</th>
                                <th>Desk Name</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {serviceDesks.length === 0 ? (
                                <tr>
                                    <td colSpan="3">No service desks found.</td>
                                </tr>
                            ) : (
                                serviceDesks.map((serviceDesk) => (
                                    <tr key={serviceDesk.id}>
                                        <td>{serviceDesk.deskNumber}</td>
                                        <td>{serviceDesk.name}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(serviceDesk)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() =>
                                                    handleDelete(serviceDesk.id)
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

            <div className="management-table">
                <h2>Free Service Desks</h2>

                <table>
                    <thead>
                        <tr>
                            <th>Desk Number</th>
                            <th>Desk Name</th>
                        </tr>
                    </thead>

                    <tbody>
                        {freeDesks.length === 0 ? (
                            <tr>
                                <td colSpan="2">No free service desks found.</td>
                            </tr>
                        ) : (
                            freeDesks.map((serviceDesk) => (
                                <tr key={serviceDesk.id}>
                                    <td>{serviceDesk.deskNumber}</td>
                                    <td>{serviceDesk.name}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ServiceDesks;
