import { render, screen } from "@testing-library/react";

import { Container } from "./container";

describe("Container", () => {
  it("renders the requested semantic element", () => {
    render(
      <Container as="section" aria-label="Intro">
        Content
      </Container>,
    );

    expect(screen.getByRole("region", { name: "Intro" })).toHaveTextContent("Content");
  });
});
