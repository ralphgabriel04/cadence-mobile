import { fireEvent, render, screen } from "@testing-library/react-native";

import { NotFoundScreen } from "../not-found-screen";

const mockReplace = jest.fn();
const mockPush = jest.fn();

jest.mock("expo-router", () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
}));

beforeEach(() => jest.clearAllMocks());

describe("NotFoundScreen", () => {
  it("explains the dead link in French", () => {
    render(<NotFoundScreen />);
    expect(screen.getByText("Page introuvable")).toBeTruthy();
    expect(screen.getByText(/n'existe pas ou n'est plus valide/)).toBeTruthy();
  });

  // "/" decides the home per role; replace keeps the dead link out of history.
  it("sends the user back to the entry route without stacking the dead link", () => {
    render(<NotFoundScreen />);
    fireEvent.press(screen.getByText("Retour à l'accueil"));
    expect(mockReplace).toHaveBeenCalledWith("/");
    expect(mockPush).not.toHaveBeenCalled();
  });

  it("offers no retry, which cannot fix a missing route", () => {
    render(<NotFoundScreen />);
    expect(screen.queryByText("Réessayer")).toBeNull();
  });
});
