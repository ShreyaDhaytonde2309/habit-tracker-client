import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import HabitForm from "@/app/components/HabitForm";

describe("HabitForm", () => {
  it("submits the trimmed habit name with the defaults and clears the input", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<HabitForm onCreate={onCreate} />);

    const input = screen.getByLabelText(/new habit name/i);
    await userEvent.type(input, "  Drink water  ");
    await userEvent.click(screen.getByRole("button", { name: /add habit/i }));

    expect(onCreate).toHaveBeenCalledWith("Drink water", "General", 7, "");
    expect(input).toHaveValue("");
  });

  it("submits the category and weekly target selected by the user", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<HabitForm onCreate={onCreate} />);

    await userEvent.type(screen.getByLabelText(/new habit name/i), "Run 5k");
    await userEvent.selectOptions(screen.getByLabelText(/habit category/i), "Health");
    await userEvent.selectOptions(screen.getByLabelText(/times per week/i), "3");
    await userEvent.click(screen.getByRole("button", { name: /add habit/i }));

    expect(onCreate).toHaveBeenCalledWith("Run 5k", "Health", 3, "");
  });

  it("does not submit an empty or whitespace-only name", async () => {
    const onCreate = vi.fn();
    render(<HabitForm onCreate={onCreate} />);

    await userEvent.type(screen.getByLabelText(/new habit name/i), "   ");
    expect(screen.getByRole("button", { name: /add habit/i })).toBeDisabled();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("clears the input immediately, so typing the next habit during an in-flight submit isn't wiped out", async () => {
    let resolveFirst: () => void;
    const firstSubmit = new Promise<void>((resolve) => {
      resolveFirst = resolve;
    });
    const onCreate = vi.fn().mockReturnValueOnce(firstSubmit).mockResolvedValue(undefined);
    render(<HabitForm onCreate={onCreate} />);

    const input = screen.getByLabelText(/new habit name/i);
    const addButton = screen.getByRole("button", { name: /add habit/i });

    await userEvent.type(input, "Habit A");
    await userEvent.click(addButton);
    expect(input).toHaveValue("");

    await userEvent.type(input, "Habit B");
    expect(input).toHaveValue("Habit B");
    expect(addButton).toBeDisabled();

    resolveFirst!();
    await screen.findByDisplayValue("Habit B");
    expect(addButton).toBeEnabled();
  });

  it("restores the typed name if creating the habit fails", async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error("network error"));
    render(<HabitForm onCreate={onCreate} />);

    const input = screen.getByLabelText(/new habit name/i);
    await userEvent.type(input, "Drink water");
    await userEvent.click(screen.getByRole("button", { name: /add habit/i }));

    await screen.findByDisplayValue("Drink water");
  });
});
