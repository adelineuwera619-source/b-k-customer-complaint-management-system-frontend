
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import supportAgentService from "../services/supportAgentService";
import customerService from "../services/customerService";
import complaintTypeService from "../services/complaintTypeService";
import serviceDeskService from "../services/serviceDeskService";

function SupportAgentDetail() {
    const { id } = useParams();

    const [agent, setAgent] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [complaintTypes, setComplaintTypes] = useState([]);
    const [serviceDesks, setServiceDesks] = useState([]);

    const [selectedComplaintTypeId, setSelectedComplaintTypeId] = useState("");
    const [selectedDeskNumber, setSelectedDeskNumber] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(true);

    const loadData = async () => {
        try {
            setLoading(true);

            const agentResponse = await supportAgentService.getById(id);
            const customersResponse =
                await customerService.getBySupportAgent(id);
            const typesResponse = await complaintTypeService.getAll();
            const desksResponse = await serviceDeskService.getFree();

            setAgent(agentResponse.data);
            setCustomers(customersResponse.data);
            setComplaintTypes(typesResponse.data);
            setServiceDesks(desksResponse.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load support agent details."
            );
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const handleAssignComplaintType = async (event) => {
        event.preventDefault();

        if (!selectedComplaintTypeId) {
            setMessage("Please select a complaint type.");
            setMessageType("error");
            return;
        }

        try {
            const response = await supportAgentService.assignComplaintType(
                id,
                selectedComplaintTypeId
            );

            setMessage(response.data);
            setMessageType("success");
            setSelectedComplaintTypeId("");
            await loadData();
        } catch (error) {
            setMessage(
                error.response?.data || "Could not assign complaint type."
            );
            setMessageType("error");
        }
    };

    const handleChangeServiceDesk = async (event) => {
        event.preventDefault();

        if (!selectedDeskNumber) {
            setMessage("Please select a service desk.");
            setMessageType("error");
            return;
        }

        try {
            const response = await supportAgentService.changeServiceDesk(
                id,
                selectedDeskNumber
            );

            setMessage(response.data);
            setMessageType("success");
            setSelectedDeskNumber("");
            await loadData();
        } catch (error) {
            setMessage(
                error.response?.data || "Could not change service desk."
            );
            setMessageType("error");
        }
    };

    if (loading) {
        return (
            <div className="page-content">
                <p>Loading support agent details...</p>
            </div>
        );
    }

    if (!agent) {
        return (
            <div className="page-content">
                <h1>Support Agent Not Found</h1>
                <Link to="/support-agents">Back to Support Agents</Link>
            </div>
        );
    }

    return (
        <div className="page-content">
            <h1>Support Agent Details</h1>

            <p>
                <strong>First Name:</strong> {agent.firstName}
            </p>
            <p>
                <strong>Last Name:</strong> {agent.lastName}
            </p>
            <p>
                <strong>Email:</strong> {agent.email}
            </p>
            <p>
                <strong>Service Desk:</strong>{" "}
                {agent.serviceDesk?.deskNumber || "Not assigned"}
            </p>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            <div className="management-form">
                <h2>Assign Complaint Type</h2>

                <form onSubmit={handleAssignComplaintType}>
                    <select
                        value={selectedComplaintTypeId}
                        onChange={(event) =>
                            setSelectedComplaintTypeId(event.target.value)
                        }
                        required
                    >
                        <option value="">Select Complaint Type</option>
                        {complaintTypes.map((type) => (
                            <option key={type.id} value={type.id}>
                                {type.name}
                            </option>
                        ))}
                    </select>

                    <button type="submit">Assign Complaint Type</button>
                </form>
            </div>

            <div className="management-form">
                <h2>Change Service Desk</h2>

                <form onSubmit={handleChangeServiceDesk}>
                    <select
                        value={selectedDeskNumber}
                        onChange={(event) =>
                            setSelectedDeskNumber(event.target.value)
                        }
                        required
                    >
                        <option value="">Select Available Service Desk</option>
                        {serviceDesks.map((desk) => (
                            <option key={desk.id} value={desk.deskNumber}>
                                {desk.deskNumber} - {desk.name}
                            </option>
                        ))}
                    </select>

                    <button type="submit">Change Service Desk</button>
                </form>
            </div>

            <div className="management-table">
                <h2>Customers Assigned to This Agent</h2>

                {customers.length === 0 ? (
                    <p>
                        No customers have complaints assigned to this support
                        agent.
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
                            {customers.map((customer) => (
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
            </div>

            <p>
                <Link to="/support-agents">Back to Support Agents</Link>
            </p>
        </div>
    );
}

export default SupportAgentDetail;
