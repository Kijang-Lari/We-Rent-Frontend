import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { FitSupport } from "./fit-support";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
function fillForm() {
  render(<FitSupport productId="product-123" />);
  fireEvent.click(
    screen.getByRole("button", { name: "Contact customer support" }),
  );
  fireEvent.change(screen.getByLabelText("Your email"), {
    target: { value: "customer@example.test" },
  });
  fireEvent.change(screen.getByLabelText("Your sizing question"), {
    target: { value: "Will size M fit me?" },
  });
}
it("sends the question and product context, then confirms acceptance", async () => {
  const fetch = vi.fn().mockResolvedValue({ ok: true });
  vi.stubGlobal("fetch", fetch);
  fillForm();
  fireEvent.click(screen.getByRole("button", { name: "Send question" }));
  await screen.findByText(/Your question has been submitted/);
  expect(fetch).toHaveBeenCalledWith(
    "https://formspree.io/f/xdegnwoz",
    expect.objectContaining({
      method: "POST",
      headers: { Accept: "application/json" },
    }),
  );
  const body = fetch.mock.calls[0][1].body as FormData;
  expect(body.get("email")).toBe("customer@example.test");
  expect(body.get("message")).toBe("Will size M fit me?");
  expect(body.get("productId")).toBe("product-123");
  expect(body.get("productUrl")).toContain("/products/product-123");
});
it.each(["http", "network"])(
  "keeps input and permits retry on %s failure",
  async (kind) => {
    const fetch =
      kind === "http"
        ? vi.fn().mockResolvedValue({ ok: false })
        : vi.fn().mockRejectedValue(new Error("offline"));
    vi.stubGlobal("fetch", fetch);
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));
    await screen.findByRole("alert");
    expect(screen.getByLabelText("Your sizing question")).toHaveValue(
      "Will size M fit me?",
    );
    fetch.mockResolvedValue({ ok: true });
    fireEvent.click(screen.getByRole("button", { name: "Send question" }));
    await screen.findByText(/Your question has been submitted/);
  },
);
it("blocks repeat submissions while sending", async () => {
  let resolve!: (value: { ok: boolean }) => void;
  const fetch = vi.fn().mockReturnValue(
    new Promise((done) => {
      resolve = done;
    }),
  );
  vi.stubGlobal("fetch", fetch);
  fillForm();
  fireEvent.submit(screen.getByRole("form", { name: "Sizing help" }));
  fireEvent.submit(screen.getByRole("form", { name: "Sizing help" }));
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
  resolve({ ok: true });
  await waitFor(() =>
    expect(screen.queryByRole("form")).not.toBeInTheDocument(),
  );
});
it("does not send a blank question", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  fillForm();
  fireEvent.change(screen.getByLabelText("Your sizing question"), {
    target: { value: "   " },
  });
  fireEvent.click(screen.getByRole("button", { name: "Send question" }));
  expect(fetch).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toBeInTheDocument();
});
