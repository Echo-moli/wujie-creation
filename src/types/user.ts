export type OAuthProviderId = "google" | "github" | "gitee" | "wechat" | "qq";

export interface OAuthProviderStatus {
  id: OAuthProviderId;
  label: string;
  shortLabel: string;
  region: "domestic" | "global";
  enabled: boolean;
}

export interface PublicUserProfile {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  avatarUrl: string;
  website: string;
  githubHandle: string;
  favoriteAgent: string;
  favoriteModel: string;
  createdAt: string;
}

export interface UserProfile extends PublicUserProfile {
  email: string;
  hasPassword: boolean;
  linkedProviders: OAuthProviderId[];
  updatedAt: string;
}

export interface AuthMeResponse {
  user: UserProfile | null;
  likedIds: number[];
  bookmarkedIds: number[];
}
