# TUZAMURANE Cooperative Management System

A full-stack web application to manage cooperative member records.

## Tech Stack
- **Backend**: Node.js, Express, MySQL
- **Frontend**: React.js, Tailwind CSS
- **Environment**: Dotenv for configuration

## Installation

### Backend
1. `cd server`
2. `npm install`
3. Create `.env` file with your MySQL credentials.
4. `node index.js`

### Frontend
1. `cd client`
2. `npm install`
3. `npm start`

## API Endpoints
- `GET /api/members` - Retrieve all members
- `POST /api/members` - Register a new member
- `PUT /api/members/:id` - Update member details
- `DELETE /api/members/:id` - Delete a member