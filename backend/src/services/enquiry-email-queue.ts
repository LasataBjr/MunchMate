import { db } from "../database/connection.js";
import { getEnquiryById } from "./enquiry.service.js";
import { sendEnquiryNotification } from "./email.service.js";

let running = false;

export async function deliverQueuedEnquiryEmails() {
  if (running) return;
  running = true;
  try {
    // Claim each job atomically. A stopped worker's lease expires after five minutes.
    const claim = db.prepare(`
      UPDATE enquiry_email_queue SET attempts = attempts + 1, next_attempt = unixepoch() + 300
      WHERE enquiry_id = (
        SELECT enquiry_id FROM enquiry_email_queue
        WHERE sent_at IS NULL AND next_attempt <= unixepoch()
        ORDER BY next_attempt, enquiry_id LIMIT 1
      ) RETURNING enquiry_id, attempts
    `);
    for (;;) {
      const job = claim.get() as { enquiry_id: number; attempts: number } | undefined;
      if (!job) break;
      const enquiry = getEnquiryById(job.enquiry_id);
      if (!enquiry) continue;
      const result = await sendEnquiryNotification(enquiry);
      if (result.status === "sent") {
        db.prepare("UPDATE enquiry_email_queue SET sent_at = CURRENT_TIMESTAMP, last_error = NULL WHERE enquiry_id = ? AND attempts = ?")
          .run(job.enquiry_id, job.attempts);
      } else {
        const reason = result.status === "failed" ? result.error : result.status;
        const delay = Math.min(3600, 60 * 2 ** Math.min(job.attempts - 1, 6));
        db.prepare("UPDATE enquiry_email_queue SET last_error = ?, next_attempt = unixepoch() + ? WHERE enquiry_id = ? AND attempts = ?")
          .run(reason, delay, job.enquiry_id, job.attempts);
        console.warn(`Enquiry ${enquiry.enquiry_number}: email retry in ${delay}s (${reason})`);
      }
    }
  } catch (error) {
    console.error("Unable to process queued enquiry emails:", error);
  } finally {
    running = false;
  }
}
