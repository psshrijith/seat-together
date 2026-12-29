import { Router } from "express";
import { checkId } from "../middleware/checkId.ts";
import { isListOfIds } from "../utils/isListOfIds.ts";
import { checkOpenPayment, findPaymentByOrder } from "../payments/checkPayment.ts";
import { startPayment } from "../payments/startPayment.ts";
import { isSignatureValid } from "../razorpay.ts";
import { requireUser } from "../sessions.ts";

export const paymentsRouter = Router();
paymentsRouter.param("id", checkId);

// Write the bill. The browser sends what it shows, so we can check that nothing changed
paymentsRouter.post("/events/:id/pay", requireUser, async (req, res) => {
  const { seatIds, amount } = req.body ?? {};
  if (!isListOfIds(seatIds) || !Number.isInteger(amount)) {
    res.status(400).json({ error: "Send the seats and the amount" });
    return;
  }
  res.json(await startPayment(res.locals.user.id, Number(req.params.id), seatIds, amount));
});

// The browser says "I paid". Check it, then sell the seats
paymentsRouter.post("/payments/verify", requireUser, async (req, res) => {
  const { orderId, paymentId, signature } = req.body ?? {};
  if (![orderId, paymentId, signature].every((value) => typeof value === "string")) {
    res.status(400).json({ error: "The payment details are missing" });
    return;
  }
  const payment = await findPaymentByOrder(orderId, res.locals.user.id);
  if (!payment || !isSignatureValid(orderId, paymentId, signature)) {
    res.status(400).json({ error: "This payment is not valid" });
    return;
  }

  const status = await checkOpenPayment(payment);
  if (status === "unpaid") {
    res.status(409).json({ error: "Your payment isn't confirmed yet. Don't pay again. Try later" });
    return;
  }
  res.json({ status, amount: payment.amount });
});
