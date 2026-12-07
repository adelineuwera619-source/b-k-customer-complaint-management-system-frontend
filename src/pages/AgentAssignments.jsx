
import { useEffect, useState } from "react";
import supportAgentService from "../services/supportAgentService";
import complaintTypeService from "../services/complaintTypeService";
import serviceDeskService from "../services/serviceDeskService";

function AgentAssignments() {
    const [agents, setAgents] = useState([]);
    const [complaintTypes, setComplaintTypes] = useState([]);
    const [serviceDesks, setServiceDesks] = useState([]);

    const [selectedAgentId, setSelectedAgentId] = useState("");
    const [selectedComplaintTypeId, setSelectedComplaintTypeId] = useState("");
    const [selectedDeskNumber, setSelectedDeskNumber] = useState("");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);

                const agentsResponse = await supportAgentService.getAll();
                const typesResponse = await complaintTypeService.getAll();
                const desksResponse = await serviceDeskService.getFree();

                setAgents(agentsResponse.data);
                setComplaintTypes(typesResponse.data);
                setServiceDesks(desksResponse.data);
            } catch (error) {
                setMessage(
                    error.response?.data || "Could not load assignment data."
                );
                setMessageType("error");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const handleAssignComplaintType = async (event) => {
        event.preventDefault();

        if (!selectedAgentId || !selectedComplaintTypeId) {
            setMessage("Please select a support agent and complaint type.");
            setMessageType("error");
            return;
        }

        try {
            const response = await supportAgentService.assignComplaintType(
                selectedAgentId,
                selectedComplaintTypeId
            );

            setMessage(response.data);
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not assign complaint type."
            );
            setMessageType("error");
        }
    };

    const handleChangeServiceDesk = async (event) => {
        event.preventDefault();

        if (!selectedAgentId || !selectedDeskNumber) {
            setMessage("Please select a support agent and service desk.");
            setMessageType("error");
            return;
        }

        try {
            const response = await supportAgentService.changeServiceDesk(
                selectedAgentId,
                selectedDeskNumber
            );

            setMessage(response.data);
            setMessageType("success");

            const desksResponse = await serviceDeskService.getFree();
            setServiceDesks(desksResponse.data);
        } catch (error) {
            setMessage(
                error.response?.data || "Could not change service desk."
            );
            setMessageType("error");
        }
    };

    return (
    <div className="page-content">
        <h1>Support Agent Assignments</h1>

        {message && (
            <p className={`feedback-message ${messageType}`}>
                {message}
            </p>
        )}

        {loading ? (
            <p>Loading assignment data...</p>
        ) : (
            <form
                className="management-form"
                onSubmit={handleAssignComplaintType}
            >
                <h2>Assign Complaint Type to Support Agent</h2>

                <select
                    value={selectedAgentId}
                    onChange={(event) => setSelectedAgentId(event.target.value)}
                    required
                >
                    <option value="">Select Support Agent</option>
                    {agents.map((agent) => (
                        <option key={agent.id} value={agent.id}>
                            {agent.firstName} {agent.lastName}
                        </option>
                    ))}
                </select>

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

                <button type="submit">
                    Assign Complaint Type
                </button>
            </form>
        )}
                <form
            className="management-form"
            onSubmit={handleChangeServiceDesk}
        >
            <h2>Change Support Agent Service Desk</h2>

            <select
                value={selectedAgentId}
                onChange={(event) => setSelectedAgentId(event.target.value)}
                required
            >
                <option value="">Select Support Agent</option>
                {agents.map((agent) => (
                    <option key={agent.id} value={agent.id}>
                        {agent.firstName} {agent.lastName}
                    </option>
                ))}
            </select>

            <select
                value={selectedDeskNumber}
                onChange={(event) => setSelectedDeskNumber(event.target.value)}
                required
            >
                <option value="">Select Available Service Desk</option>
                {serviceDesks.map((desk) => (
                    <option key={desk.id} value={desk.deskNumber}>
                        {desk.deskNumber} - {desk.name}
                    </option>
                ))}
            </select>

            <button type="submit">
                Change Service Desk
            </button>
        </form>
    </div>
);
}

export default AgentAssignments;
