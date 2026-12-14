import { describe, expect, it } from "vitest";
import {
    buildApiMessages,
    findLastAssistantIndex,
    findLastUserIndexBefore,
    getChatTitle,
    serializeMessages,
} from "./chatMessages.js";

describe("message lookup", () => {
    it("finds the most recent assistant message or reports that none exists", () => {
        expect(findLastAssistantIndex([
            { sender: "user" },
            { sender: "assistant" },
            { sender: "user" },
            { sender: "assistant" },
        ])).toBe(3);
        expect(findLastAssistantIndex([{ sender: "user" }])).toBe(-1);
    });

    it("finds only user messages before the exclusive boundary", () => {
        const messages = [
            { sender: "user" },
            { sender: "assistant" },
            { sender: "user" },
        ];

        expect(findLastUserIndexBefore(messages, 2)).toBe(0);
        expect(findLastUserIndexBefore(messages, 3)).toBe(2);
    });
});

describe("chat titles", () => {
    it("uses the latest user message and normalizes whitespace", () => {
        expect(getChatTitle([
            { sender: "user", text: "Earlier message" },
            { sender: "assistant", text: "Response" },
            { sender: "user", text: "  Latest\n  question  " },
        ], "Previous title", 0)).toBe("Latest question");
    });
});

describe("message serialization", () => {
    it("keeps persisted message details and excludes image payloads", () => {
        const messages = serializeMessages([{
            id: "message-1",
            sender: "user",
            text: "See attached page",
            isError: true,
            feedback: "helpful",
            tabs: [{ id: 1, title: "Example" }],
            images: [{ dataUrl: "data:image/png;base64,private-image-data" }],
        }]);

        expect(messages).toEqual([{
            id: "message-1",
            sender: "user",
            text: "See attached page",
            isError: true,
            feedback: "helpful",
            tabs: [{ id: 1, title: "Example" }],
        }]);
    });
});

describe("buildApiMessages context window", () => {
    it("limits conversation messages and includes attached tab context", () => {
        const messages = buildApiMessages([
            { sender: "user", text: "Older message" },
            { sender: "user", text: "Current question", tabs: [{
                title: "Example page",
                url: "https://example.test/page",
                content: "Visible page text",
            }] },
            { sender: "assistant", text: "Previous answer" },
        ], {
            activeProfile: { contextMessageCount: 2 },
            compactMemory: null,
            userPreference: "",
            isPreferenceIncognitoEnabled: false,
        });

        expect(messages).toHaveLength(2);
        expect(messages[0]).toMatchObject({
            role: "user",
            content: "Current question\n\nAttached browser tabs:\nPage title: Example page\nPage URL: https://example.test/page\nPage content:\nVisible page text",
        });
        expect(messages[1]).toMatchObject({ role: "assistant", content: "Previous answer" });
    });
});

describe("buildApiMessages preference Incognito", () => {
    it("omits saved preference text while keeping compact memory", () => {
        const messages = buildApiMessages(
            [{ sender: "user", text: "Hello" }],
            {
                activeProfile: { contextMessageCount: 20 },
                compactMemory: "Earlier summary",
                userPreference: "Be brief",
                isPreferenceIncognitoEnabled: true,
            },
        );

        expect(messages[0].content).toContain("Earlier summary");
        expect(messages[0].content).not.toContain("Be brief");
        expect(messages[1]).toMatchObject({ role: "user", content: "Hello" });
    });
});
