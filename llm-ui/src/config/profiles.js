export const provider = {
    OPENAI: "openai",
    CLAUDE: "claude",
    GROK: "grok"
};

export const defaultProfiles = [
    {
        id: provider.OPENAI,
        name: "OpenAI",
        endpoint: "https://api.openai.com/v1/chat/completions",
        contextMessageCount: 20,
        selectable: true,
    },
    {
        id: provider.GROK,
        name: "Grok",
        endpoint: "https://api.x.ai/v1/chat/completions",
        contextMessageCount: 20,
        selectable: false,
    },
    {
        id: provider.CLAUDE,
        name: "Claude",
        endpoint: "https://api.anthropic.com/v1/messages",
        contextMessageCount: 20,
        maxTokens: 4096,
        selectable: true,
    }
];

export const selectableProfiles = defaultProfiles.filter((profile) => profile.selectable);

/**
 * Resolves the selectable provider profile saved for the current browser origin.
 * @returns {Object} The matching provider profile, or the default profile.
 */
export const getActiveProfile = () => {
    const saved = localStorage.getItem("activeProfileId");
    return selectableProfiles.find(p => p.id.toLowerCase() === saved?.toLowerCase()) || selectableProfiles[0];
};
