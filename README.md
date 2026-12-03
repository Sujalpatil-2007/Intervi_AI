# InterviAI – AI-Powered Mock Interview Platform

InterviAI is an AI-powered mock interview platform designed to help students and job seekers prepare for technical interviews. It allows users to upload their resumes, analyze their skills, practice interview questions, and receive AI-generated feedback to improve their interview performance.

## 🚀 Features

- **User Authentication** – Secure registration and login using JWT and HTTP-only cookies.
- **Resume Upload** – Upload resumes in PDF format.
- **AI Resume Analysis** – Extract resume text and analyze skills using Google Gemini AI.
- **AI-Generated Interviews** – Generate interview questions based on user skills and target roles.
- **Mock Interview Practice** – Practice interview questions in a structured environment.
- **Interview Evaluation** – Get AI-powered feedback and performance insights.
- **Dashboard** – Track interview history, scores, skill analysis, and progress.
- **Responsive UI** – Access the platform across desktop and mobile devices.

## 🛠️ Tech Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- React Router
- Axios
- TanStack React Query
- Framer Motion
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Cookie Parser
- Multer

### AI & Services
- Google Gemini API
- Cloudinary (Resume Storage)

### Deployment
- Vercel (Frontend)
- Render (Backend)
- MongoDB Atlas (Database)

## 📁 Project Structure

```text
InterviAI/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── ...
│   ├── index.html
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── service/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Sujalpatil-2007/Intervi_AI.git
cd InterviAI
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_BASE_URL=/api
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=3000
NODE_ENV=development

MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret

CLIENT_URL=http://localhost:5173

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

Never commit your `.env` files or expose your API keys and credentials.

### 4. Run the application

Start the backend:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open:

```text
http://localhost:5173
```

## 🌐 Live Demo

- **Live Application:** https://intervi-ai-lime.vercel.app/
- **GitHub Repository:** https://github.com/Sujalpatil-2007/Intervi_AI

## 🔐 Security

- Passwords are securely hashed.
- Authentication uses JWT.
- HTTP-only cookies are used for session management.
- Environment variables are used to protect sensitive credentials.
- Protected API routes restrict access to authenticated users.

## 🎯 Project Goals

InterviAI aims to make interview preparation more accessible by combining AI-powered resume analysis, personalized interview practice, and performance tracking in one platform.

## 👨‍💻 Author

**Sujal Patil**

BSc Computer Science Student | Aspiring Software Engineer & AI Engineer

- GitHub: [Sujalpatil-2007](https://github.com/Sujalpatil-2007)
- LinkedIn: [Sujal Patil](https://www.linkedin.com/in/sujal-patil-600014416/)

---

⭐ If you find this project interesting, consider giving the repository a star!
