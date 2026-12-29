import { pool } from "./db.ts";
import { checkOpenPayment } from "./payments/checkPayment.ts";
import { finishRefund } from "./payments/refund.ts";
import type { Payment } from "./payments/shared.ts";

async function runForEach(sql: string, job: (payment: Payment) => Promise<unknown>) {
  const { rows } = await pool.query<Payment>(sql);
  for (const payment of rows) {
    // One payment that fails must not stop the others
    await job(payment).catch((error) => console.error(`Payment ${payment.id} failed:`, error));
  }
}

async function finishPayments() {
  // People who paid and closed the tab before the browser could tell us
  await runForEach(
    `SELECT * FROM payments WHERE status = 'created'
       AND created_at BETWEEN now() - interval '2 hours' AND now() - interval '1 minute'
     ORDER BY id DESC LIMIT 20`,
    checkOpenPayment,
  );
  // Refunds that didn't work the first time
  await runForEach(
    "SELECT * FROM payments WHERE status = 'refund_pending' ORDER BY id LIMIT 20",
    finishRefund,
  );
}

export function startJobs() {
  const runAndWait = async () => {
    await finishPayments().catch((error) => console.error("The payment job failed:", error));
    setTimeout(runAndWait, 60_000);
  };
  runAndWait();
}
