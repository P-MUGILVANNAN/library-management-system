import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js"; 
import bookRoutes from "./routes/bookRoutes.js";
import borrowRoutes from "./routes/borrowRoutes.js";
dotenv.config();

connectDB(); // Call DB connection before routes

const app = express();
app.use(express.json());
app.use(cors(
    {
        origin: process.env.CLIENT_URL
    }
));

app.get('/', (req, res) => {
    res.send("Express app is running");
})

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/borrow", borrowRoutes);

app.listen(process.env.PORT, () => {
    console.log(`Server is running on port ${process.env.PORT}`);
})