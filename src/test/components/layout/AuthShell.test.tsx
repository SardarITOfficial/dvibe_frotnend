import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";

import AuthShell from "@/components/layout/AuthShell";
import { messages, renderWithIntl } from "@/test/utils/renderWithIntl";

const t = messages.Auth;

describe("AuthShell", () => {
  it("should render its children", () => {
    renderWithIntl(
      <AuthShell>
        <p>Login form</p>
      </AuthShell>,
    );

    expect(screen.getByText("Login form")).toBeInTheDocument();
  });

  it("should link back to the home page", () => {
    renderWithIntl(<AuthShell>content</AuthShell>);

    expect(screen.getByRole("link", { name: t.backToHome })).toHaveAttribute(
      "href",
      "/",
    );
  });

  it("should show the copyright footer", () => {
    renderWithIntl(<AuthShell>content</AuthShell>);

    expect(
      screen.getByText(new RegExp(String(new Date().getFullYear()))),
    ).toBeInTheDocument();
  });

  it("should show the language switcher by default", () => {
    renderWithIntl(<AuthShell>content</AuthShell>);

    expect(
      screen.getByRole("button", { name: messages.Header.languageLabel }),
    ).toBeInTheDocument();
  });

  it("should hide the language switcher when disabled", () => {
    renderWithIntl(<AuthShell showLanguageSwitcher={false}>content</AuthShell>);

    expect(
      screen.queryByRole("button", { name: messages.Header.languageLabel }),
    ).not.toBeInTheDocument();
  });
});