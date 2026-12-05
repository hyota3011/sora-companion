import { createContext, useContext } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ChatInput from "./ChatInput.jsx";

const reasoningLevelRef = { current: "none" };
const choosenModelRef = { current: null };
const ConversationTestContext = createContext(null);

/**
 * Provides the conversation context needed to render the chat input.
 * @param {string} providerId - The provider to show in the selector.
 * @returns {Object} The context value for the chat input.
 */
function createConversationValue(providerId) {
    return {
        activeProfile: { id: providerId, name: providerId === "claude" ? "Claude" : "OpenAI" },
        choosenModelRef,
        handleCompact: vi.fn(),
        isStreaming: false,
        reasoningLevelRef,
    };
}

/**
 * Renders the chat input with a provider context that can be changed in place.
 * @param {string} [providerId="openai"] - The initial provider identifier.
 * @returns {Object} Render helpers including a provider update action.
 */
function renderChatInput(providerId = "openai") {
    const result = render(
        <ConversationTestContext.Provider value={createConversationValue(providerId)}>
            <ChatInput />
        </ConversationTestContext.Provider>,
    );
    return {
        ...result,
        rerenderProfile(nextProviderId) {
            result.rerender(
                <ConversationTestContext.Provider value={createConversationValue(nextProviderId)}>
                    <ChatInput />
                </ConversationTestContext.Provider>,
            );
        },
    };
}

vi.mock("../context/ChatContext", () => ({
    useComposerContext: () => ({
        attachedImages: [],
        attachedTabs: [],
        attachmentError: "",
        handleAddImageFiles: vi.fn(),
        handleAddTabs: vi.fn(),
        handleInput: vi.fn(),
        handleKeyDown: vi.fn(),
        handleRemoveImage: vi.fn(),
        handleRemoveTab: vi.fn(),
        handleSend: vi.fn(),
        inputValue: "",
        textareaRef: { current: null },
    }),
    useConversationContext: () => useContext(ConversationTestContext),
    useSettingsContext: () => ({ isPreferenceLoading: false }),
}));

describe("ChatInput reasoning effort selector", () => {
    beforeEach(() => {
        choosenModelRef.current = null;
        reasoningLevelRef.current = "none";
        localStorage.clear();
    });

    it("selects high, updates the session ref, and closes the menu", async () => {
        const user = userEvent.setup();
        renderChatInput();

        await user.click(screen.getByTitle("Effort"));
        expect(screen.getByRole("button", { name: "High" })).toBeVisible();

        await user.click(screen.getByRole("button", { name: "High" }));

        expect(reasoningLevelRef.current).toBe("high");
        expect(screen.getByTitle("Effort")).toHaveTextContent("High");
        expect(screen.queryByRole("button", { name: "Max" })).not.toBeInTheDocument();
    });

    it("keeps a single selector when the provider changes to Claude", async () => {
        const user = userEvent.setup();
        const { container, rerenderProfile } = renderChatInput();

        reasoningLevelRef.current = "low";
        localStorage.setItem("activeProfileId", "claude");
        rerenderProfile("claude");

        expect(within(container).getAllByTitle("Select model")).toHaveLength(1);
        expect(within(container).getAllByTitle("Effort")).toHaveLength(1);
        expect(within(container).getByTitle("Effort")).toHaveTextContent("Low");

        await user.click(within(container).getByTitle("Select model"));
        await user.click(within(container).getByRole("button", { name: /Sonnet/ }));
        expect(within(container).getAllByTitle("Select model")).toHaveLength(1);
        expect(within(container).getByTitle("Select model")).toHaveTextContent("Sonnet");

        await user.click(within(container).getByTitle("Effort"));
        expect(within(container).queryByRole("button", { name: "None" })).not.toBeInTheDocument();
    });
});
