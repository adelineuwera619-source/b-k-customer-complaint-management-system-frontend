# BK Customer Complaint Management System

## Project Description

The BK Customer Complaint Management System is a web application developed to help manage customer complaints at Bank of Kigali.

The system allows users to manage customers, support agents, complaint types, service desks, complaints, and resolution actions. It also provides a dashboard for viewing system information and searching complaints by date.

## Technologies Used

### Frontend
- React
- JavaScript
- Axios
- React Router
- CSS
- Vite

### Backend
- Java
- Spring Boot
- REST API

### Database
- PostgreSQL

## Main Features

1. Home page with navigation menu.
2. Complaint types management (Create, Read, Update, Delete).
3. Service desks management and free desk listing.
4. Customer management.
5. Customer search by last name.
6. Support agents management.
7. View support agent details and assigned customers.
8. Assign complaint types to support agents.
9. Change support agents' service desks.
10. View complaints and filter by status.
11. Create new complaints.
12. Update complaint status and delete complaints.
13. View complaint details and record resolution actions.
14. View customer resolution history.
15. Dashboard showing system statistics.
16. Search complaints within a selected date range.

## Project Structure

```text
src/
├── api/
│   └── api.js
├── pages/
│   ├── ComplaintTypes.jsx
│   ├── ServiceDesks.jsx
│   ├── Customers.jsx
│   ├── SupportAgents.jsx
│   ├── AgentAssignments.jsx
│   ├── Complaints.jsx
│   └── Dashboard.jsx
├── services/
├── App.jsx
├── App.css
├── index.css
└── main.jsx
```

## Installation and Setup

### Requirements

- Node.js and npm
- Java JDK 21
- PostgreSQL
- Maven (or the included Maven Wrapper)

### 1. Clone the Frontend Repository

```bash
git clone https://github.com/adelineuwera619-source/b-k-customer-complaint-management-system-frontend.git
```

### 2. Open the Frontend Folder

```bash
cd b-k-customer-complaint-management-system-frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Frontend

```bash
npm run dev
```

Open the local address displayed in the terminal, normally:

`http://localhost:5173`

## Backend Setup

Clone the backend repository:

```bash
git clone https://github.com/adelineuwera619-source/b-k-customer-complaint-management-system-backend.git
```

Open the backend project and configure PostgreSQL in:

`src/main/resources/application.properties`

Create and configure the database before starting the backend.

Run the backend on port 8080 using:

```cmd
mvnw.cmd spring-boot:run
```

The frontend communicates with the backend through Axios using:

`http://localhost:8080/api`

## Important Notes

- Start PostgreSQL before running the backend.
- Start the backend before testing frontend operations.
- Both frontend and backend should be running during testing.
- The backend handles data storage and validation.
- The frontend displays success messages and error messages returned by the backend.

## Author

**Uwera Adeline**

**Student ID:** 27520

Adventist University of Central Africa (AUCA)

Department of Information Technology

Web Technology and Internet Final Examination Project
