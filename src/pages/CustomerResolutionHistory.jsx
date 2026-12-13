
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import resolutionActionService from "../services/resolutionActionService";

function CustomerResolutionHistory() {
    const { accountNumber } = useParams();

    const [actions, setActions] = useState([]);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const loadHistory = async () => {
        try {
            setLoading(true);

            const response =
                await resolutionActionService.getByCustomerAccount(accountNumber);

            setActions(response.data);
            setMessage("");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load resolution history."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadHistory();
    }, [accountNumber]);

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this resolution action?"
        );

        if (!confirmed) return;

        try {
            const response = await resolutionActionService.delete(id);

            setMessage(response.data);
            setMessageType("success");

            await loadHistory();
        } catch (error) {
            setMessage(
                error.response?.data || "Could not delete resolution action."
            );
            setMessageType("error");
        }
    };

    return (
        <div className="page-content">
            <h1>Customer Resolution History</h1>

            <p>
                <strong>Account Number:</strong> {accountNumber}
            </p>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            {loading ? (
                <p>Loading resolution history...</p>
            ) : actions.length === 0 ? (
                <p>No resolution action yet</p>
            ) : (
                <div className="management-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Action Date</th>
                                <th>Action Taken</th>
                                <th>Explanation</th>
                                <th>Refund Amount</th>
                                <th>Complaint</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {actions.map((action) => (
                                <tr key={action.id}>
                                    <td>{action.actionDate}</td>
                                    <td>{action.actionTaken}</td>
                                    <td>{action.explanation}</td>
                                    <td>{action.refundAmount}</td>
                                    <td>
                                        {action.complaint?.subject || "Not available"}
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="delete-button"
                                            onClick={() => handleDelete(action.id)}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <p>
                <Link to="/customers">Back to Customers</Link>
            </p>
        </div>
    );
}

export default CustomerResolutionHistory;
