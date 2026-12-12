"use client";

import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";

const endpoint =
  process.env.NEXT_PUBLIC_FORMSPREE_ENDPOINT ||
  "https://formspree.io/f/xdegnwoz";

export function FitSupport({ productId }: { productId: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const sending = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    if (!form.reportValidity()) return;
    const body = new FormData(form);
    if (!String(body.get("message") ?? "").trim()) {
      setStatus("error");
      return;
    }
    body.set("productId", productId);
    body.set(
      "productUrl",
      `${window.location.origin}/products/${encodeURIComponent(productId)}`,
    );
    body.set("subject", `WeRent sizing help: ${productId}`);
    sending.current = true;
    setStatus("sending");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body,
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Submission failed");
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timeout);
      sending.current = false;
    }
  }

  return (
    <div className="fit-empty">
      <p>No fit feedback yet. Need help choosing your size?</p>
      <button
        type="button"
        className="text-link"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        Contact customer support
      </button>
      <div id={id} hidden={!open}>
        {status === "success" ? (
          <p role="status">
            Your question has been submitted. Customer support can reply to your
            email.
          </p>
        ) : (
          <form
            className="fit-support-form"
            onSubmit={submit}
            aria-label="Sizing help"
            aria-busy={status === "sending"}
          >
            <p>
              Ask about sizing for product <strong>{productId}</strong>.
            </p>
            <label htmlFor={`${id}-email`}>Your email</label>
            <input
              id={`${id}-email`}
              type="email"
              name="email"
              autoComplete="email"
              required
              maxLength={254}
            />
            <label htmlFor={`${id}-message`}>Your sizing question</label>
            <textarea
              id={`${id}-message`}
              name="message"
              rows={4}
              required
              maxLength={2000}
            />
            <input
              type="text"
              name="_gotcha"
              tabIndex={-1}
              autoComplete="off"
              hidden
              aria-hidden="true"
            />
            <p className="support-note">
              Your email and question will be sent to WeRent customer support
              through Formspree.
            </p>
            {status === "error" && (
              <p role="alert">
                Unable to confirm submission. Check your email and question,
                then try again.
              </p>
            )}
            <button type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send question"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
