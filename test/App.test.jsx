import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";

const successfulResponse = (data) => ({
  ok: true,
  json: async () => data,
});

describe("Skywatch weather alerts", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("fetches alerts for a normalized state abbreviation and clears the input", async () => {
    fetch.mockResolvedValue(
      successfulResponse({
        title: "Current alerts for New York",
        features: [{ properties: { headline: "Coastal flood advisory" } }],
      }),
    );
    render(<App />);

    const input = screen.getByPlaceholderText("Enter state abbreviation");
    fireEvent.change(input, { target: { value: "ny" } });
    fireEvent.click(screen.getByRole("button", { name: /get weather alerts/i }));

    expect(input).toHaveValue("");
    await screen.findByText("Coastal flood advisory");
    expect(fetch).toHaveBeenCalledWith(
      "https://api.weather.gov/alerts/active?area=NY",
    );
    expect(document.querySelector(".alert-summary")).toHaveTextContent(
      "Current alerts for New York: 1 alert",
    );
  });

  it("renders an empty state when there are no active alerts", async () => {
    fetch.mockResolvedValue(
      successfulResponse({ title: "Current alerts for Alaska", features: [] }),
    );
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText("Enter state abbreviation"), {
      target: { value: "AK" },
    });
    fireEvent.click(screen.getByRole("button", { name: /get weather alerts/i }));

    expect(await screen.findByText("All clear for now")).toBeInTheDocument();
    expect(document.querySelector(".alert-summary")).toHaveTextContent(
      "Current alerts for Alaska: 0 alerts",
    );
  });

  it("rejects an unknown state code without making a request", async () => {
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText("Enter state abbreviation"), {
      target: { value: "ZZ" },
    });
    fireEvent.click(screen.getByRole("button", { name: /get weather alerts/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Enter a valid two-letter U.S. state or territory abbreviation.",
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it("shows network and HTTP errors, then clears them on a successful request", async () => {
    fetch.mockRejectedValueOnce(new Error("Network failure"));
    render(<App />);
    const input = screen.getByPlaceholderText("Enter state abbreviation");
    const button = screen.getByRole("button", { name: /get weather alerts/i });

    fireEvent.change(input, { target: { value: "CA" } });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Network failure");

    fetch.mockResolvedValueOnce({ ok: false, status: 503 });
    fireEvent.change(input, { target: { value: "NY" } });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Weather service returned an error (503).",
    );

    fetch.mockResolvedValueOnce(
      successfulResponse({ title: "Current alerts", features: [] }),
    );
    fireEvent.change(input, { target: { value: "FL" } });
    fireEvent.click(button);
    await waitFor(() => expect(screen.queryByRole("alert")).not.toBeInTheDocument());
    expect(screen.getByText("All clear for now")).toBeInTheDocument();
  });

  it("shows a loading status while the request is in progress", async () => {
    let resolveFetch;
    fetch.mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );
    render(<App />);
    fireEvent.change(screen.getByPlaceholderText("Enter state abbreviation"), {
      target: { value: "TX" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /get weather alerts/i }),
    );

    expect(screen.getByRole("status")).toHaveTextContent(
      "Checking for active alerts...",
    );
    resolveFetch(
      successfulResponse({ title: "Current alerts", features: [] }),
    );
    await screen.findByText("All clear for now");
  });
});
