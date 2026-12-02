export type SubscriptionPreset = {
  key: string;
  name: string;
  iconUrl?: string;
  color: string;
  subtagId?: "ott" | "ai_agent" | "software" | "app";
};

export const SUBSCRIPTION_PRESETS: SubscriptionPreset[] = [
  { key: "netflix", name: "Netflix", iconUrl: "https://cdn.simpleicons.org/netflix/E50914", color: "#E50914", subtagId: "ott" },
  { key: "prime", name: "Amazon Prime", iconUrl: "https://www.google.com/s2/favicons?domain=primevideo.com&sz=64", color: "#00A8E1", subtagId: "ott" },
  { key: "youtube", name: "YouTube Premium", iconUrl: "https://cdn.simpleicons.org/youtube/FF0000", color: "#FF0000", subtagId: "ott" },
  { key: "spotify", name: "Spotify", iconUrl: "https://cdn.simpleicons.org/spotify/1DB954", color: "#1DB954", subtagId: "ott" },
  { key: "jiohotstar", name: "JioHotstar", iconUrl: "https://www.google.com/s2/favicons?domain=hotstar.com&sz=64", color: "#0F1014", subtagId: "ott" },
  { key: "apple", name: "Apple One", iconUrl: "https://cdn.simpleicons.org/apple/999999", color: "#555555", subtagId: "ott" },
  { key: "chatgpt", name: "ChatGPT", iconUrl: "https://www.google.com/s2/favicons?domain=chatgpt.com&sz=64", color: "#10A37F", subtagId: "ai_agent" },
  { key: "claude", name: "Claude", iconUrl: "https://cdn.simpleicons.org/anthropic/D97757", color: "#D97757", subtagId: "ai_agent" },
  { key: "gemini", name: "Gemini", iconUrl: "https://cdn.simpleicons.org/googlegemini/4285F4", color: "#4285F4", subtagId: "ai_agent" },
  { key: "copilot", name: "GitHub Copilot", iconUrl: "https://cdn.simpleicons.org/githubcopilot/000000", color: "#333333", subtagId: "ai_agent" },
  { key: "notion", name: "Notion", iconUrl: "https://cdn.simpleicons.org/notion/000000", color: "#333333", subtagId: "software" },
  { key: "adobe", name: "Adobe Creative Cloud", iconUrl: "https://www.google.com/s2/favicons?domain=adobe.com&sz=64", color: "#FF0000", subtagId: "software" },
  { key: "xbox", name: "Xbox Game Pass", iconUrl: "https://www.google.com/s2/favicons?domain=xbox.com&sz=64", color: "#107C10", subtagId: "app" },
  { key: "playstation", name: "PlayStation Plus", iconUrl: "https://cdn.simpleicons.org/playstation/003791", color: "#003791", subtagId: "app" },
];

export const getSubscriptionPreset = (title: string) =>
  SUBSCRIPTION_PRESETS.find((p) => p.name.toLowerCase() === title.toLowerCase());
