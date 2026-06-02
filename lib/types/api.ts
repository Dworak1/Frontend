export type Lang = "mr" | "en" | "hi";

export type Translation = {
  title: string;
  subtitle: string;
  brief: string;
  body: string;
  reviewed: boolean;
};

export type ArticleTranslations = Partial<Record<Lang, Translation>>;

export type ArticleMedia = {
  url: string;
  type: "image" | "video";
  key: string;
};

export type ArticleStatus = "pending" | "approved" | "rejected" | "shadow_banned";
export type AuthorRole = "master_admin" | "moderator" | "contributor";

export type Article = {
  id: string;
  clusterId: string;
  authorId: string;
  authorRole: AuthorRole;
  categoryId: string;
  locationId: string | null;
  originalLang: Lang;
  translations: ArticleTranslations;
  coverImage?: { url: string; key: string } | null;
  media: ArticleMedia[];
  tags: string[];
  status: ArticleStatus;
  whatsappShare: boolean;
  isBreakingNews: boolean;
  breakingNewsDuration: number | null;
  breakingNewsExpiresAt: string | null;
  rejectionReason: string | null;
  resubmissionCount: number;
  viewCount: number;
  likeCount: number;
  dislikeCount: number;
  createdAt: string;
  approvedAt: string | null;
  updatedAt: string;
};

export type AdCard = {
  _type: "ad";
  id: string;
  clusterId: string;
  title: string;
  mediaUrl: string;
  targetUrl: string;
  adType: "feed_card" | "sponsored_article";
  position: number;
  active: boolean;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
};

export type FeedItem = Article | AdCard;

export type FeedResponse = {
  data: FeedItem[];
  breakingNews: Article[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type Category = {
  id: string;
  clusterId: string;
  nameMr: string;
  nameEn: string;
  nameHi: string;
  active: boolean;
};

export type LocationItem = {
  id: string;
  clusterId: string;
  name: string;
  active: boolean;
};

export type User = {
  id: string;
  clusterId: string;
  phone: string;
  email: string | null;
  name: string | null;
  role: AuthorRole;
  avatar: string | null;
  bio: string | null;
  followersCount: number;
  followingCount: number;
  totalLikesReceived?: number;
  walletBalance: number;
  isShadowBanned: boolean;
  isDisabled: boolean;
  isVerified?: boolean;
  location?: string | null;
  backgroundImage?: string | null;
  interests?: string[] | null;
  occupation?: string | null;
  createdAt: string;
};

export type Comment = {
  id: string;
  clusterId: string;
  articleId: string;
  authorId: string;
  parentId: string | null;
  body: string;
  depth: number;
  createdAt: string;
  author?: Pick<User, "id" | "name" | "avatar">;
  replies?: Comment[];
};

export type Notification = {
  id: string;
  clusterId: string;
  userId: string;
  type:
    | "approval_alert"
    | "rejection_alert"
    | "follower_alert"
    | "comment_alert"
    | "breaking_news_alert"
    | "system_message";
  payload: Record<string, unknown>;
  read: boolean;
  createdAt: string;
};

export function isAd(item: FeedItem): item is AdCard {
  return (item as AdCard)._type === "ad";
}
