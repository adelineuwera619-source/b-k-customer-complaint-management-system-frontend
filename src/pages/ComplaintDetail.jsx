
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import complaintService from "../services/complaintService";
import resolutionActionService from "../services/resolutionActionService";

function ComplaintDetail() {
    const { id } = useParams();

    const [complaint, setComplaint] = useState(null);
    const [actionTaken, setActionTaken] = useState("");
    const [explanation, setExplanation] = useState("");
    const [refundAmount, setRefundAmount] = useState(0);

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadComplaint = async () => {
        try {
            setLoading(true);

            const response = await complaintService.getById(id);
            setComplaint(response.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load complaint details."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadComplaint();
    }, [id]);

    const handleSaveResolutionAction = async (event) => {
        event.preventDefault();

        if (!actionTaken.trim() || !explanation.trim()) {
            setMessage("Please complete all resolution action fields.");
            setMessageType("error");
            return;
        }

        if (
            Number(refundAmount) < 0 ||
            !Number.isFinite(Number(refundAmount))
        ) {
            setMessage("Refund amount must be zero or greater.");
            setMessageType("error");
            return;
        }

        try {
            setSaving(true);

            const actionData = {
                actionTaken: actionTaken.trim(),
                explanation: explanation.trim(),
                refundAmount: Number(refundAmount)
            };

            const response = await resolutionActionService.create(
                id,
                actionData
            );

            setMessage(response.data);
            setMessageType("success");

            setActionTaken("");
            setExplanation("");
            setRefundAmount(0);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not save resolution action."
            );
            setMessageType("error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="page-content">
                <p>Loading complaint details...</p>
            </div>
        );
    }

    if (!complaint) {
        return (
            <div className="page-content">
                <h1>Complaint Not Found</h1>
                <Link to="/complaints">Back to Complaints</Link>
            </div>
        );
    }

    return (
        <div className="page-content">
            <h1>Complaint Details</h1>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            <div className="management-table">
                <p>
                    <strong>Subject:</strong> {complaint.subject}
                </p>
                <p>
                    <strong>Complaint Date:</strong> {complaint.complaintDate}
                </p>
                <p>
                    <strong>Priority:</strong> {complaint.priority}
                </p>
                <p>
                    <strong>Status:</strong> {complaint.status}
                </p>
                <p>
                    <strong>Customer:</strong>{" "}
                    {complaint.customer?.firstName}{" "}
                    {complaint.customer?.lastName}
                </p>
                <p>
                    <strong>Customer Account:</strong>{" "}
                    {complaint.customer?.accountNumber}
                </p>
                <p>
                    <strong>Support Agent:</strong>{" "}
                    {complaint.supportAgent?.firstName}{" "}
                    {complaint.supportAgent?.lastName}
                </p>
            </div>

            {complaint.status === "RESOLVED" && (
                <div className="management-form">
                    <h2>Record Resolution Action</h2>

                    <form onSubmit={handleSaveResolutionAction}>
                        <label>Action Taken</label>
                        <input
                            type="text"
                            value={actionTaken}
                            onChange={(event) =>
                                setActionTaken(event.target.value)
                            }
                            placeholder="Enter action taken"
                        />

                        <label>Explanation</label>
                        <textarea
                            value={explanation}
                            onChange={(event) =>
                                setExplanation(event.target.value)
                            }
                            placeholder="Explain how the complaint was resolved"
                        />

                        <label>Refund Amount</label>
                        <input
                            type="number"
                            min="0"
                            value={refundAmount}
                            onChange={(event) =>
                                setRefundAmount(event.target.value)
                            }
                        />

                        <button type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Save Resolution Action"}
                        </button>
                    </form>
                </div>
            )}

            <p>
                <Link to="/complaints">Back to Complaints</Link>
            </p>
        </div>
    );
}

export default ComplaintDetail;
