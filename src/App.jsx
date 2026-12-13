
import { BrowserRouter, Routes, Route, Link } from "react-router";
import { useEffect, useState } from "react";
import dashboardService from "./services/dashboardService";
import "./App.css";
import ComplaintTypes from "./pages/ComplaintTypes";
import ServiceDesks from "./pages/ServiceDesks";
import Customers from "./pages/Customers";
import SupportAgents from "./pages/SupportAgents";
import AgentAssignments from "./pages/AgentAssignments";
import Complaints from "./pages/Complaints";
import Dashboard from "./pages/Dashboard";
import SupportAgentDetail from "./pages/SupportAgentDetail";
import ComplaintDetail from "./pages/ComplaintDetail";
import NewComplaint from "./pages/NewComplaint";
import CustomerResolutionHistory from "./pages/CustomerResolutionHistory";


function Home() {
  const [summary, setSummary] = useState({});

  useEffect(() => {
    const loadSummary = async () => {
      try {
        const response = await dashboardService.getSummary();
        setSummary(response.data);
      } catch (error) {
        console.log("Could not load dashboard information.");
      }
    };

    loadSummary();
  }, []);

  return (
    <div className="page-content">
      <h1>Welcome to BK Customer Complaint Management System</h1>

      <p>
        This system helps Bank of Kigali manage customer complaints,
        support agents, service desks and complaint resolutions.
      </p>

      <div className="welcome-card">
        <h2>Customer Support Management</h2>
        <p>
          Use the navigation menu to manage complaints and customer
          support information.
        </p>
      </div>

      <h2>System Statistics</h2>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <h3>Total Customers</h3>
          <p>{summary.customers ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>Support Agents</h3>
          <p>{summary.supportAgents ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>Free Service Desks</h3>
          <p>{summary.freeServiceDesks ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>Received Complaints</h3>
          <p>{summary.received ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>In Progress Complaints</h3>
          <p>{summary.inProgress ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>Resolved Complaints</h3>
          <p>{summary.resolved ?? 0}</p>
        </div>

        <div className="dashboard-card">
          <h3>Withdrawn Complaints</h3>
          <p>{summary.withdrawn ?? 0}</p>
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="page-content">
      <h1>404 - Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/">Return to Home</Link>
    </div>
  );
}

function Layout() {
  return (
    <div className="app-container">
      <header className="header">
        <h2>BK Customer Complaint Management System</h2>
      </header>

      <nav className="navigation">
        <Link to="/">Home</Link>
        <Link to="/complaint-types">Complaint Types</Link>
        <Link to="/service-desks">Service Desks</Link>
        <Link to="/customers">Customers</Link>
        <Link to="/support-agents">Support Agents</Link>
        <Link to="/agent-assignments">Agent Assignments</Link>
        <Link to="/complaints">Complaints</Link>
        <Link to="/dashboard">Dashboard</Link>
      </nav>

      <main>
        <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/complaint-types" element={<ComplaintTypes />} />
  <Route path="/service-desks" element={<ServiceDesks />} />
  <Route path="/customers" element={<Customers />} />
  <Route
    path="/customers/:accountNumber/resolution-actions"
    element={<CustomerResolutionHistory />}
/>
  <Route path="/support-agents" element={<SupportAgents />} />
  <Route path="/support-agents/:id" element={<SupportAgentDetail />} />
  <Route path="/agent-assignments" element={<AgentAssignments />} />
  <Route path="/complaints" element={<Complaints />} />
  <Route path="/complaints/new" element={<NewComplaint />} />
  <Route path="/complaints/:id" element={<ComplaintDetail />} />
  <Route path="/dashboard" element={<Dashboard />} />
  <Route path="*" element={<NotFound />} />
</Routes>
      </main>

      <footer className="footer">
        <p>Bank of Kigali - Customer Complaint Management System</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}

export default App;
