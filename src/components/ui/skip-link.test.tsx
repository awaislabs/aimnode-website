import { render, screen } from "@testing-library/react";

import { SkipLink } from "./skip-link";

describe("SkipLink", () => {
  it("links to the main content target", () => {
    render(<SkipLink targetId="main-content" />);

    expect(screen.getByRole("link", { name: "Skip to main content" })).toHaveAttribute(
      "href",
      "#main-content",
    );
  });
});
