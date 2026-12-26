import cookieParser from "cookie-parser";
import express from "express";
import { authRouter } from "./routes/auth.ts";
import { bookingsRouter } from "./routes/bookings.ts";
import { eventsRouter } from "./routes/events.ts";
import { healthRouter } from "./routes/health.ts";


const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRouter);
app.use("/events", eventsRouter);
app.use(bookingsRouter);
app.use(healthRouter);


app.listen(3000, () => console.log("Running on http://localhost:3000"));
