import { render, screen } from "@testing-library/react";

import { MotionProvider } from "./motion-provider";
import { Reveal } from "./reveal";

class IntersectionObserverStub {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}

describe("Reveal", () => {
  beforeEach(() => {
    vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
  });

  it("renders its children inside the Motion provider", () => {
    render(
      <MotionProvider>
        <Reveal>
          <h2>Heading</h2>
        </Reveal>
      </MotionProvider>,
    );

    expect(screen.getByRole("heading", { name: "Heading" })).toBeInTheDocument();
  });
});
