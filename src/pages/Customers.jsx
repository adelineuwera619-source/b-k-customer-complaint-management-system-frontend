
import { useEffect, useState } from "react";
import { Link } from "react-router";
import customerService from "../services/customerService";
import resolutionActionService from "../services/resolutionActionService";

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [searchLastName, setSearchLastName] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [accountNumber, setAccountNumber] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");

    const [editingId, setEditingId] = useState(null);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(false);

    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [resolutionActions, setResolutionActions] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const loadCustomers = async () => {
        try {
            setLoading(true);

            const response = await customerService.getAll();
            setCustomers(response.data);
        } catch (error) {
            setMessage(error.response?.data || "Could not load customers.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCustomers();
    }, []);

    const clearForm = () => {
        setFirstName("");
        setLastName("");
        setAccountNumber("");
        setEmail("");
        setPhone("");
        setEditingId(null);
    };

    const handleSearch = async (event) => {
        event.preventDefault();

        if (!searchLastName.trim()) {
            setMessage("Please enter a last name to search.");
            setMessageType("error");
            return;
        }

        try {
            setLoading(true);

            const response = await customerService.searchByLastName(
                searchLastName.trim()
            );

            setCustomers(response.data);
            setMessage(`${response.data.length} customer(s) found.`);
            setMessageType("success");
        } catch (error) {
            setMessage(error.response?.data || "Could not search customers.");
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (
            !firstName.trim() ||
            !lastName.trim() ||
            !accountNumber.trim() ||
            !email.trim() ||
            !phone.trim()
        ) {
            setMessage("Please fill in all customer fields.");
            setMessageType("error");
            return;
        }

        const customerData = {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            accountNumber: accountNumber.trim(),
            email: email.trim(),
            phone: phone.trim()
        };

        try {
            let response;

            if (editingId) {
                response = await customerService.update(editingId, customerData);
            } else {
                response = await customerService.create(customerData);
            }

            setMessage(response.data);
            setMessageType("success");

            clearForm();
            await loadCustomers();
        } catch (error) {
            setMessage(error.response?.data || "The operation was not successful.");
            setMessageType("error");
        }
    };

    const handleEdit = (customer) => {
        setEditingId(customer.id);
        setFirstName(customer.firstName);
        setLastName(customer.lastName);
        setAccountNumber(customer.accountNumber);
        setEmail(customer.email);
        setPhone(customer.phone);
        setMessage("");
    };

    const handleCancelEdit = () => {
        clearForm();
        setMessage("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this customer?"
        );

        if (!confirmed) return;

        try {
            const response = await customerService.delete(id);

            setMessage(response.data);
            setMessageType("success");

            if (selectedCustomer?.id === id) {
                setSelectedCustomer(null);
                setResolutionActions([]);
            }

            await loadCustomers();
        } catch (error) {
            setMessage(error.response?.data || "Could not delete customer.");
            setMessageType("error");
        }
    };

    const handleViewHistory = async (customer) => {
        try {
            setLoadingHistory(true);
            setSelectedCustomer(customer);
            setResolutionActions([]);
            setMessage("");

            const response = await resolutionActionService.getByCustomerAccount(
                customer.accountNumber
            );

            setResolutionActions(response.data);
            setMessage(
                response.data.length === 0
                    ? "No resolution history found for this customer."
                    : "Resolution history loaded successfully."
            );
            setMessageType("success");
        } catch (error) {
            setMessage(
                error.response?.data || "Could not load customer resolution history."
            );
            setMessageType("error");
        } finally {
            setLoadingHistory(false);
        }
    };

    return (
        <div className="page-content">
            <h1>Customers Management</h1>

            <form className="management-form" onSubmit={handleSubmit}>
                <h2>
                    {editingId ? "Edit Customer" : "Add New Customer"}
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
                    type="text"
                    placeholder="Enter account number"
                    value={accountNumber}
                    onChange={(event) => setAccountNumber(event.target.value)}
                />

                <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />

                <input
                    type="tel"
                    placeholder="Enter phone number"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                />

                <button type="submit">
                    {editingId ? "Update Customer" : "Add Customer"}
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

            <form className="management-form" onSubmit={handleSearch}>
                <h2>Search Customers by Last Name</h2>

                <input
                    type="text"
                    placeholder="Enter customer last name"
                    value={searchLastName}
                    onChange={(event) => setSearchLastName(event.target.value)}
                />

                <button type="submit">Search</button>

                <button
                    type="button"
                    className="cancel-button"
                    onClick={async () => {
                        setSearchLastName("");
                        setMessage("");
                        await loadCustomers();
                    }}
                >
                    Show All Customers
                </button>
            </form>

            {message && (
                <p className={`feedback-message ${messageType}`}>
                    {typeof message === "string"
                        ? message
                        : JSON.stringify(message)}
                </p>
            )}

            {selectedCustomer && (
                <div className="management-table">
                    <h2>
                        Resolution History: {selectedCustomer.firstName}{" "}
                        {selectedCustomer.lastName}
                    </h2>

                    <p>
                        <strong>Account Number:</strong>{" "}
                        {selectedCustomer.accountNumber}
                    </p>

                    {loadingHistory ? (
                        <p>Loading resolution history...</p>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Action Taken</th>
                                    <th>Explanation</th>
                                    <th>Refund Amount</th>
                                    <th>Action Date</th>
                                    <th>Complaint</th>
                                </tr>
                            </thead>

                            <tbody>
                                {resolutionActions.length === 0 ? (
                                    <tr>
                                        <td colSpan="5">
                                            No resolution actions found.
                                        </td>
                                    </tr>
                                ) : (
                                    resolutionActions.map((action) => (
                                        <tr key={action.id}>
                                            <td>{action.actionTaken}</td>
                                            <td>{action.explanation}</td>
                                            <td>{action.refundAmount}</td>
                                            <td>{action.actionDate}</td>
                                            <td>
                                                {action.complaint?.subject || "Not available"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    )}

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={() => {
                            setSelectedCustomer(null);
                            setResolutionActions([]);
                        }}
                    >
                        Close History
                    </button>
                </div>
            )}

            <div className="management-table">
                <h2>All Customers</h2>

                {loading ? (
                    <p>Loading customers...</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>First Name</th>
                                <th>Last Name</th>
                                <th>Account Number</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {customers.length === 0 ? (
                                <tr>
                                    <td colSpan="6">No customers found.</td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr key={customer.id}>
                                        <td>{customer.firstName}</td>
                                        <td>{customer.lastName}</td>
                                        <td>{customer.accountNumber}</td>
                                        <td>{customer.email}</td>
                                        <td>{customer.phone}</td>
                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(customer)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleViewHistory(customer)}
                                            >
                                                View Resolution History
                                            </button>
                                            <Link to={`/customers/${customer.accountNumber}/resolution-actions`}>
    Open Full History
</Link>
                                            <button
                                                type="button"
                                                className="delete-button"
                                                onClick={() => handleDelete(customer.id)}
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

export default Customers;
