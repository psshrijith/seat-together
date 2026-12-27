import cookieParser from "cookie-parser";
import express from "express";
import { authRouter } from "./routes/auth.ts";
import { bookingsRouter } from "./routes/bookings.ts";
import { eventsRouter } from "./routes/events.ts";
import { healthRouter } from "./routes/health.ts";
import { paymentsRouter } from "./routes/payments.ts";
import { sendError } from "./middleware/sendError.ts";
import { startJobs } from "./jobs.ts";

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRouter);
app.use("/events", eventsRouter);
app.use(bookingsRouter);
app.use(paymentsRouter);
app.use(healthRouter);
app.use(sendError);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`Running on http://localhost:${port}`));
startJobs();
