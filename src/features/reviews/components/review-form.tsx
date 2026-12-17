"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { reviewSummaryKey } from "../services/review-summary.config";
import { submitReview, type FitFeedback } from "../services/review-summary.service";

export function ReviewForm({ productId }: { productId: string }) {
  const client = useQueryClient();
  const [feedback, setFeedback] = useState<FitFeedback | "">("");
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openForm = () => setOpen(true);
    window.addEventListener("werent:add-review", openForm);
    return () => window.removeEventListener("werent:add-review", openForm);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!feedback) return setStatus("Please select a fit option first.");
    setSending(true);
    setStatus(null);
    try {
      await submitReview(productId, feedback);
      await client.invalidateQueries({ queryKey: reviewSummaryKey(productId) });
      setFeedback("");
      setStatus("Review submitted successfully.");
    } catch {
      setStatus("Unable to submit review. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (!open) return null;

  return (
    <form id="review-form" className="review-form" onSubmit={handleSubmit}>
      <div className="review-form-heading">
        <span className="review-form-kicker">YOUR EXPERIENCE</span>
        <h3>How does the fit feel?</h3>
        <p>Choose one option to help the next renter.</p>
      </div>
      <div className="review-form-options" role="radiogroup" aria-label="Fit feedback">
        {(["RUNS_SMALL", "TRUE_TO_SIZE", "RUNS_LARGE"] as const).map((value) => (
          <label key={value} className="review-form-option">
            <input type="radio" name="fitFeedback" value={value} checked={feedback === value} onChange={() => setFeedback(value)} />
            <span>{value === "RUNS_SMALL" ? "Runs small" : value === "TRUE_TO_SIZE" ? "True to size" : "Runs large"}</span>
          </label>
        ))}
      </div>
      <div className="review-form-actions">
        <button className="review-submit" type="submit" disabled={sending}>{sending ? "Submitting..." : "Submit feedback"}</button>
        <button className="review-cancel" type="button" onClick={() => setOpen(false)} disabled={sending}>Close</button>
      </div>
      {status && <p role="status">{status}</p>}
    </form>
  );
}
