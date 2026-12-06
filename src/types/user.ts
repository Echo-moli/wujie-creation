export interface PublicUserProfile {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarColor: string;
  website: string;
  githubHandle: string;
  favoriteAgent: string;
  favoriteModel: string;
  createdAt: string;
}

export interface UserProfile extends PublicUserProfile {
  email: string;
  updatedAt: string;
}

export interface AuthMeResponse {
  user: UserProfile | null;
  likedIds: number[];
  bookmarkedIds: number[];
}
