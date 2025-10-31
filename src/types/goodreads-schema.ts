export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never;
};
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
};

export type AdSize = {
  height: Scalars["Int"]["input"];
  width: Scalars["Int"]["input"];
};

export type AdsTargeting = {
  __typename?: "AdsTargeting";
  behavioral?: Maybe<BehavioralTargeting>;
  contextual?: Maybe<ContextualTargeting>;
};

export type AdspAd = {
  __typename?: "AdspAd";
  adFeedbackUrl: Scalars["String"]["output"];
  height?: Maybe<Scalars["Int"]["output"]>;
  rawHtml: Scalars["String"]["output"];
  width?: Maybe<Scalars["Int"]["output"]>;
};

export type AdspAdBags = {
  __typename?: "AdspAdBags";
  adFeedbackUrl: Scalars["String"]["output"];
  height?: Maybe<Scalars["Int"]["output"]>;
  rawHtml: Scalars["String"]["output"];
  width?: Maybe<Scalars["Int"]["output"]>;
};

export type Article = {
  id: Scalars["ID"]["output"];
};

export type ArticleBlogEdge = ArticleEdge &
  Edge & {
    __typename?: "ArticleBlogEdge";
    node: Blog;
  };

export type ArticleEdge = {
  node: Article;
};

export type ArticleInterviewEdge = ArticleEdge &
  Edge & {
    __typename?: "ArticleInterviewEdge";
    node: Interview;
  };

export type Award = {
  __typename?: "Award";
  awardedAt?: Maybe<Scalars["Float"]["output"]>;
  category?: Maybe<Scalars["String"]["output"]>;
  designation?: Maybe<AwardDesignation>;
  name?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type AwardDesignation = "NOMINEE" | "VOTING_IN_PROGRESS" | "WINNER";

export type BehavioralTargeting = {
  __typename?: "BehavioralTargeting";
  adGroupNames?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  age?: Maybe<Scalars["String"]["output"]>;
  authors?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  blockedAuthors?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  experimentGroup?: Maybe<Scalars["String"]["output"]>;
  gender?: Maybe<Scalars["String"]["output"]>;
  genres?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  treatmentValue?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  userTargetingSettings?: Maybe<UserTargetingSettings>;
};

export type BlockUserInput = {
  id: Scalars["ID"]["input"];
};

export type BlockUserPayload = {
  __typename?: "BlockUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type BlockedUsersConnection = Connection & {
  __typename?: "BlockedUsersConnection";
  edges?: Maybe<Array<Maybe<BlockedUsersEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type BlockedUsersEdge = Edge & {
  __typename?: "BlockedUsersEdge";
  node: User;
};

export type Blog = Article &
  Node & {
    __typename?: "Blog";
    body: Scalars["String"]["output"];
    commentsCount?: Maybe<Scalars["Int"]["output"]>;
    createdAt?: Maybe<Scalars["Float"]["output"]>;
    id: Scalars["ID"]["output"];
    imageUrl: Scalars["String"]["output"];
    likesCount?: Maybe<Scalars["Int"]["output"]>;
    publishedAt?: Maybe<Scalars["Float"]["output"]>;
    title?: Maybe<Scalars["String"]["output"]>;
    updatedAt?: Maybe<Scalars["Float"]["output"]>;
    webUrl: Scalars["String"]["output"];
  };

export type Book = Node & {
  __typename?: "Book";
  bookEditLinks?: Maybe<Array<Maybe<ContextualEditLink>>>;
  bookGenres?: Maybe<Array<Maybe<BookGenre>>>;
  bookLists?: Maybe<BookListsConnection>;
  bookSeries?: Maybe<Array<Maybe<BookSeries>>>;
  description?: Maybe<Scalars["String"]["output"]>;
  details?: Maybe<BookDetails>;
  featureFlags?: Maybe<FeatureFlags>;
  id: Scalars["ID"]["output"];
  imageUrl?: Maybe<Scalars["String"]["output"]>;
  legacyId: Scalars["Int"]["output"];
  links?: Maybe<BookLinks>;
  primaryContributorEdge?: Maybe<BookContributorEdge>;
  reviewEditUrl?: Maybe<Scalars["String"]["output"]>;
  /** @deprecated To be removed, use 'Work.reviews' */
  reviews?: Maybe<BookReviewsConnection>;
  secondaryContributorEdges?: Maybe<Array<Maybe<BookContributorEdge>>>;
  similarBooks?: Maybe<SimilarBooksConnection>;
  /** @deprecated Use 'Query.getWorkSocialReviews' */
  socialReviews?: Maybe<BookReviewsConnection>;
  socialSignals?: Maybe<Array<Maybe<SocialSignal>>>;
  stats?: Maybe<BookOrWorkStats>;
  title?: Maybe<Scalars["String"]["output"]>;
  titleComplete?: Maybe<Scalars["String"]["output"]>;
  titlePrimary?: Maybe<Scalars["String"]["output"]>;
  viewerShelving?: Maybe<Shelving>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
  work?: Maybe<Work>;
};

export type BookBookListsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type BookDescriptionArgs = {
  stripped?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type BookLinksArgs = {
  rto?: InputMaybe<Scalars["String"]["input"]>;
};

export type BookReviewsArgs = {
  filters?: InputMaybe<BookReviewsFilterInput>;
  pagination?: InputMaybe<PaginationInput>;
};

export type BookSimilarBooksArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type BookSocialReviewsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type BookSocialSignalsArgs = {
  shelfStatus: Array<InputMaybe<ShelfStatus>>;
};

export type BookAd = NativeAd & {
  __typename?: "BookAd";
  book: Book;
  customDescription?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  viewerNotInterested?: Maybe<Scalars["Boolean"]["output"]>;
};

export type BookContributorEdge = Edge & {
  __typename?: "BookContributorEdge";
  node: Contributor;
  role?: Maybe<Scalars["String"]["output"]>;
};

export type BookDetails = {
  __typename?: "BookDetails";
  asin?: Maybe<Scalars["String"]["output"]>;
  format?: Maybe<Scalars["String"]["output"]>;
  isbn?: Maybe<Scalars["String"]["output"]>;
  isbn13?: Maybe<Scalars["String"]["output"]>;
  language?: Maybe<Language>;
  numPages?: Maybe<Scalars["Int"]["output"]>;
  officialUrl?: Maybe<Scalars["String"]["output"]>;
  publicationTime?: Maybe<Scalars["Float"]["output"]>;
  publisher?: Maybe<Scalars["String"]["output"]>;
};

export type BookGenre = {
  __typename?: "BookGenre";
  genre: Genre;
};

export type BookLink = Link & {
  __typename?: "BookLink";
  name: Scalars["String"]["output"];
  ref?: Maybe<Scalars["String"]["output"]>;
  url: Scalars["String"]["output"];
};

export type BookLinks = {
  __typename?: "BookLinks";
  libraryLinks: Array<BookLink>;
  overflowPageUrl: Scalars["String"]["output"];
  primaryAffiliateLink?: Maybe<Link>;
  secondaryAffiliateLinks: Array<BookLink>;
  seriesLink?: Maybe<SeriesLink>;
};

export type BookList = Node & {
  __typename?: "BookList";
  books?: Maybe<BookListBooksConnection>;
  commentsCount?: Maybe<Scalars["Int"]["output"]>;
  description?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  isSponsored?: Maybe<Scalars["Boolean"]["output"]>;
  keywordTags?: Maybe<KeywordTagsConnection>;
  legacyId: Scalars["Int"]["output"];
  listBooksCount?: Maybe<Scalars["Int"]["output"]>;
  ratingsCount?: Maybe<Scalars["Int"]["output"]>;
  ratingsSum?: Maybe<Scalars["Int"]["output"]>;
  title: Scalars["String"]["output"];
  uri: Scalars["String"]["output"];
  userListBookVotes?: Maybe<UserListBookVotesConnection>;
  userListVotesCount: Scalars["Int"]["output"];
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type BookListBooksArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type BookListKeywordTagsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type BookListUserListBookVotesArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type BookListBookEdge = Edge & {
  __typename?: "BookListBookEdge";
  node: Book;
};

export type BookListBooksConnection = Connection & {
  __typename?: "BookListBooksConnection";
  edges?: Maybe<Array<BookListBookEdge>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type BookListEdge = Edge & {
  __typename?: "BookListEdge";
  node: BookList;
};

export type BookListsConnection = Connection & {
  __typename?: "BookListsConnection";
  edges?: Maybe<Array<BookListEdge>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type BookOrWorkStats = {
  __typename?: "BookOrWorkStats";
  averageRating?: Maybe<Scalars["Float"]["output"]>;
  lastReviewAt?: Maybe<Scalars["Float"]["output"]>;
  ratingsCount?: Maybe<Scalars["Int"]["output"]>;
  ratingsCountDist?: Maybe<Array<Maybe<Scalars["Int"]["output"]>>>;
  ratingsSum?: Maybe<Scalars["Int"]["output"]>;
  textReviewsCount?: Maybe<Scalars["Int"]["output"]>;
  textReviewsLanguageCounts?: Maybe<Array<Maybe<TextReviewLanguageCount>>>;
};

export type BookPageSponsoredProductAds = {
  __typename?: "BookPageSponsoredProductAds";
  creativeHtmlString?: Maybe<Scalars["String"]["output"]>;
  impressionUrl?: Maybe<Scalars["String"]["output"]>;
};

export type BookPageSponsoredProductAdsInput = {
  asin: Scalars["String"]["input"];
  deviceType: DeviceType;
  sessionId: Scalars["String"]["input"];
};

export type BookPurchase = Node & {
  __typename?: "BookPurchase";
  book: Book;
  id: Scalars["ID"]["output"];
};

export type BookPurchaseEdge = Edge & {
  __typename?: "BookPurchaseEdge";
  node: BookPurchase;
};

export type BookPurchasesConnection = {
  __typename?: "BookPurchasesConnection";
  edges: Array<BookPurchaseEdge>;
  pageInfo: PageInfo;
};

export type BookPurchasesPayload = {
  __typename?: "BookPurchasesPayload";
  purchases?: Maybe<BookPurchasesConnection>;
};

export type BookReviewsConnection = Connection & {
  __typename?: "BookReviewsConnection";
  edges?: Maybe<Array<Maybe<BookReviewsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type BookReviewsEdge = Edge & {
  __typename?: "BookReviewsEdge";
  node: Review;
};

export type BookReviewsFilterInput = {
  languageCode?: InputMaybe<Scalars["String"]["input"]>;
  ratingMax?: InputMaybe<Scalars["Int"]["input"]>;
  ratingMin?: InputMaybe<Scalars["Int"]["input"]>;
  resourceId?: InputMaybe<Scalars["ID"]["input"]>;
  resourceType?: InputMaybe<ReviewFilterResourceType>;
  searchText?: InputMaybe<Scalars["String"]["input"]>;
  sort?: InputMaybe<BookReviewsSortOption>;
};

export type BookReviewsSortOption = "DEFAULT" | "NEWEST" | "OLDEST";

export type BookSeries = {
  __typename?: "BookSeries";
  series: Series;
  seriesPlacement?: Maybe<Scalars["String"]["output"]>;
  /** @deprecated Use `seriesPlacement`. */
  userPosition?: Maybe<Scalars["String"]["output"]>;
};

export type BooksConnection = Connection & {
  __typename?: "BooksConnection";
  edges?: Maybe<Array<Maybe<BooksEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl: Scalars["String"]["output"];
};

export type BooksEdge = Edge & {
  __typename?: "BooksEdge";
  node: Book;
};

export type Character = {
  __typename?: "Character";
  aliases?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  fanshipsCount?: Maybe<Scalars["Int"]["output"]>;
  fictionalFlag?: Maybe<Scalars["Boolean"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ChoiceAwardsArticleLink = {
  __typename?: "ChoiceAwardsArticleLink";
  source: Scalars["String"]["output"];
  title: Scalars["String"]["output"];
  url: Scalars["String"]["output"];
};

export type ChoiceAwardsCategory = {
  __typename?: "ChoiceAwardsCategory";
  books?: Maybe<Array<Maybe<ChoiceAwardsCategoryBook>>>;
  name: Scalars["String"]["output"];
  url: Scalars["String"]["output"];
};

export type ChoiceAwardsCategoryBook = {
  __typename?: "ChoiceAwardsCategoryBook";
  book?: Maybe<Book>;
};

export type ChoiceAwardsInstance = {
  __typename?: "ChoiceAwardsInstance";
  bestOfListLinks?: Maybe<Array<Maybe<ChoiceAwardsArticleLink>>>;
  categories?: Maybe<Array<Maybe<ChoiceAwardsCategory>>>;
  choiceChatterLinks?: Maybe<Array<Maybe<ChoiceAwardsArticleLink>>>;
  shelvedNominees?: Maybe<Array<Maybe<ChoiceAwardsCategory>>>;
  stageName?: Maybe<ChoiceAwardsStageName>;
  totalVoteCount?: Maybe<Scalars["Int"]["output"]>;
  year: Scalars["Int"]["output"];
};

export type ChoiceAwardsStageName =
  | "BETWEEN_0_1"
  | "BETWEEN_1_2"
  | "ROUND_1"
  | "ROUND_2"
  | "VOTING_CLOSED"
  | "WINNERS_ANNOUNCED";

export type Comment = Node & {
  __typename?: "Comment";
  createdAt?: Maybe<Scalars["String"]["output"]>;
  creator?: Maybe<User>;
  id: Scalars["ID"]["output"];
  text?: Maybe<Scalars["String"]["output"]>;
  updatedAt?: Maybe<Scalars["String"]["output"]>;
};

export type CommentFiltersInput = {
  resourceId: Scalars["ID"]["input"];
  sort?: InputMaybe<CommentsSortOption>;
};

export type Commentable = {
  commentCount?: Maybe<Scalars["Int"]["output"]>;
  comments?: Maybe<ResourceCommentsConnection>;
};

export type CommentableCommentsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type CommentsSortOption = "NEWEST" | "OLDEST";

export type CommunityRatingsConnection = Connection & {
  __typename?: "CommunityRatingsConnection";
  edges?: Maybe<Array<Maybe<ReviewEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type Connection = {
  edges?: Maybe<Array<Maybe<Edge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type ContextualEditLink = {
  __typename?: "ContextualEditLink";
  confirmationMessage?: Maybe<Scalars["String"]["output"]>;
  header?: Maybe<Scalars["String"]["output"]>;
  title?: Maybe<Scalars["String"]["output"]>;
  url?: Maybe<Scalars["String"]["output"]>;
};

export type ContextualTargeting = {
  __typename?: "ContextualTargeting";
  adult?: Maybe<Scalars["Boolean"]["output"]>;
  resource: Scalars["String"]["output"];
  tags?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
};

export type Contributor = Node & {
  __typename?: "Contributor";
  description?: Maybe<Scalars["String"]["output"]>;
  followers?: Maybe<ContributorFollowersConnection>;
  id: Scalars["ID"]["output"];
  isGrAuthor?: Maybe<Scalars["Boolean"]["output"]>;
  legacyId?: Maybe<Scalars["Int"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
  profileImageUrl?: Maybe<Scalars["String"]["output"]>;
  user?: Maybe<User>;
  viewerIsFollowing?: Maybe<Scalars["Boolean"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
  works?: Maybe<ContributorWorksConnection>;
};

export type ContributorFollowersConnection = Connection & {
  __typename?: "ContributorFollowersConnection";
  edges?: Maybe<Array<Maybe<ContributorFollowersEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type ContributorFollowersEdge = Edge & {
  __typename?: "ContributorFollowersEdge";
  node: User;
};

export type ContributorWorksConnection = Connection & {
  __typename?: "ContributorWorksConnection";
  edges?: Maybe<Array<Maybe<ContributorWorksEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type ContributorWorksEdge = Edge & {
  __typename?: "ContributorWorksEdge";
  node: Work;
};

export type Country = {
  __typename?: "Country";
  countryCode: Scalars["String"]["output"];
  countryName: Scalars["String"]["output"];
};

export type CreateCommentInput = {
  id: Scalars["ID"]["input"];
  text: Scalars["String"]["input"];
};

export type CreateCommentPayload = {
  __typename?: "CreateCommentPayload";
  comment?: Maybe<Comment>;
};

export type CreateFlaggingInput = {
  flaggedExplanation: Scalars["String"]["input"];
  flaggedReason: Scalars["String"]["input"];
  resourceId: Scalars["ID"]["input"];
  resourceType: Scalars["String"]["input"];
};

export type CreateFlaggingPayload = {
  __typename?: "CreateFlaggingPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type CtaBanner = Node & {
  __typename?: "CtaBanner";
  backgroundColor?: Maybe<Scalars["String"]["output"]>;
  body?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  imageUrl?: Maybe<Scalars["String"]["output"]>;
  largeImageUrl?: Maybe<Scalars["String"]["output"]>;
  link?: Maybe<Scalars["String"]["output"]>;
  smallImageUrl?: Maybe<Scalars["String"]["output"]>;
  textColor?: Maybe<Scalars["String"]["output"]>;
  title?: Maybe<Scalars["String"]["output"]>;
};

export type CtaBannerEdge = Edge & {
  __typename?: "CtaBannerEdge";
  node: CtaBanner;
};

export type CtaBannersConnection = {
  __typename?: "CtaBannersConnection";
  edges?: Maybe<Array<Maybe<CtaBannerEdge>>>;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type DataSourceHealth = {
  __typename?: "DataSourceHealth";
  healthy: Scalars["Boolean"]["output"];
  message?: Maybe<Scalars["String"]["output"]>;
};

export type DeleteCommentInput = {
  id: Scalars["ID"]["input"];
};

export type DeleteCommentPayload = {
  __typename?: "DeleteCommentPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type DeviceType = "DESKTOP" | "MOBILE";

export type DiscussionInput = {
  workId: Scalars["ID"]["input"];
};

export type Edge = {
  node: Node;
};

export type EvictCacheEntryInput = {
  cachingKeys: Scalars["String"]["input"];
  fieldName: Scalars["String"]["input"];
  typeName: Scalars["String"]["input"];
};

export type FeatureFlags = {
  __typename?: "FeatureFlags";
  hideAds?: Maybe<Scalars["Boolean"]["output"]>;
  noIndex?: Maybe<Scalars["Boolean"]["output"]>;
  noNewRatings?: Maybe<Scalars["Boolean"]["output"]>;
  noNewTextReviews?: Maybe<Scalars["Boolean"]["output"]>;
  noReviews?: Maybe<Scalars["Boolean"]["output"]>;
};

export type FeaturedArticle = {
  __typename?: "FeaturedArticle";
  genres: Array<Scalars["String"]["output"]>;
  imageUrl: Scalars["String"]["output"];
  title: Scalars["String"]["output"];
  webUrl: Scalars["String"]["output"];
};

export type FeaturedItemsConnection = {
  __typename?: "FeaturedItemsConnection";
  edges?: Maybe<Array<Maybe<ArticleEdge>>>;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type FeaturedKnhCollectionConnection = Connection & {
  __typename?: "FeaturedKNHCollectionConnection";
  edges?: Maybe<Array<Maybe<FeaturedKnhCollectionEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type FeaturedKnhCollectionEdge = Edge & {
  __typename?: "FeaturedKNHCollectionEdge";
  blurb: Scalars["String"]["output"];
  featureType: KnhFeatureType;
  node: KnhCollection;
};

export type FeaturedKnhInput = {
  pagination?: InputMaybe<PaginationInput>;
  resourceId: Scalars["ID"]["input"];
  resourceType: FeaturedKnhResourceType;
};

export type FeaturedKnhResourceType = "WORK";

export type FlexAd = NativeAd & {
  __typename?: "FlexAd";
  adName: Scalars["String"]["output"];
  bodyImageUrl: Scalars["String"]["output"];
  bodyTitle: Scalars["String"]["output"];
  bodyUrl: Scalars["String"]["output"];
  ctaText: Scalars["String"]["output"];
  customDescription?: Maybe<Scalars["String"]["output"]>;
  customHeaderText?: Maybe<Scalars["String"]["output"]>;
  customHeaderTextSignedOut?: Maybe<Scalars["String"]["output"]>;
  genres?: Maybe<Scalars["String"]["output"]>;
  hasExternalLinks?: Maybe<Scalars["Boolean"]["output"]>;
  id: Scalars["ID"]["output"];
  showSponsoredLabel?: Maybe<Scalars["Boolean"]["output"]>;
  sponsorName?: Maybe<Scalars["String"]["output"]>;
  sponsorUrl?: Maybe<Scalars["String"]["output"]>;
  viewerNotInterested?: Maybe<Scalars["Boolean"]["output"]>;
};

export type FollowContributorInput = {
  id: Scalars["ID"]["input"];
};

export type FollowContributorPayload = {
  __typename?: "FollowContributorPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type FollowUserInput = {
  legacyUserId: Scalars["ID"]["input"];
};

export type FollowUserPayload = {
  __typename?: "FollowUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type FriendEdge = Edge & {
  __typename?: "FriendEdge";
  node: User;
};

export type FriendUserInput = {
  friendEmail: Scalars["Boolean"]["input"];
  legacyUserId: Scalars["ID"]["input"];
};

export type FriendUserPayload = {
  __typename?: "FriendUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type FriendsConnection = Connection & {
  __typename?: "FriendsConnection";
  edges?: Maybe<Array<Maybe<FriendEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type Genre = Node & {
  __typename?: "Genre";
  count?: Maybe<Scalars["Int"]["output"]>;
  description?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  newReleases?: Maybe<BooksConnection>;
  popularBooks?: Maybe<TaggedBooksConnection>;
  relatedGenres?: Maybe<Array<Maybe<Genre>>>;
  tagName: Scalars["String"]["output"];
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type GenreNewReleasesArgs = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
  month?: InputMaybe<Scalars["Int"]["input"]>;
  year?: InputMaybe<Scalars["Int"]["input"]>;
};

export type GenrePopularBooksArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type GenreCollection = {
  __typename?: "GenreCollection";
  genres: Array<Maybe<Genre>>;
  pageInfo?: Maybe<PageInfo>;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type GetAdsTargetingInput = {
  contextual?: InputMaybe<GetContextualAdsTargetingInput>;
};

export type GetAdspAdBagsInput = {
  adspChannelId?: InputMaybe<Scalars["String"]["input"]>;
  age: Scalars["Int"]["input"];
  ccba?: InputMaybe<Scalars["Boolean"]["input"]>;
  deviceId: Scalars["String"]["input"];
  iba: Scalars["Boolean"]["input"];
  kcaUri?: InputMaybe<Scalars["String"]["input"]>;
  pageUrl?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  preferredSize?: InputMaybe<Scalars["String"]["input"]>;
  searchQuery?: InputMaybe<Scalars["String"]["input"]>;
  slotName: Scalars["String"]["input"];
  testFlag?: InputMaybe<Scalars["Int"]["input"]>;
};

export type GetAdspAdInput = {
  adSize?: InputMaybe<AdSize>;
  adspChannelId?: InputMaybe<Scalars["String"]["input"]>;
  age: Scalars["Int"]["input"];
  ccba?: InputMaybe<Scalars["Boolean"]["input"]>;
  deviceId: Scalars["String"]["input"];
  iba: Scalars["Boolean"]["input"];
  kcaUri?: InputMaybe<Scalars["String"]["input"]>;
  searchQuery?: InputMaybe<Scalars["String"]["input"]>;
  slotName: Scalars["String"]["input"];
  testFlag?: InputMaybe<Scalars["Int"]["input"]>;
};

export type GetContextualAdsTargetingInput = {
  id?: InputMaybe<Scalars["ID"]["input"]>;
  legacyId?: InputMaybe<Scalars["Int"]["input"]>;
  legacyResourceType?: InputMaybe<Scalars["String"]["input"]>;
};

export type GetGiveawaysInput = {
  format?: InputMaybe<GiveawayFormat>;
  genre?: InputMaybe<Scalars["String"]["input"]>;
  sort?: InputMaybe<GiveawaySortOption>;
  workId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type GetPageBannerInput = {
  id: Scalars["ID"]["input"];
  pageName: Scalars["String"]["input"];
};

export type GetTopListInput = {
  location: Scalars["String"]["input"];
  name: Scalars["String"]["input"];
  period: Scalars["String"]["input"];
};

export type GetWorksByContributorInput = {
  id: Scalars["ID"]["input"];
};

export type GetWorksForSeriesInput = {
  id: Scalars["ID"]["input"];
  isPrimary?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export type Giveaway = Node & {
  __typename?: "Giveaway";
  details: GiveawayDetails;
  id: Scalars["ID"]["output"];
  legacyId: Scalars["Int"]["output"];
  metadata: GiveawayMetadata;
  viewerEntrant?: Maybe<GiveawayEntrant>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type GiveawayDetails = {
  __typename?: "GiveawayDetails";
  book: Book;
  description: Scalars["String"]["output"];
  enterGiveawayUrl?: Maybe<Scalars["String"]["output"]>;
  format: GiveawayFormat;
  genres: Array<GiveawayGenre>;
  numCopiesAvailable: Scalars["Int"]["output"];
  numEntrants: Scalars["Int"]["output"];
};

export type GiveawayEntrant = {
  __typename?: "GiveawayEntrant";
  canEnter: Scalars["Boolean"]["output"];
  entered: Scalars["Boolean"]["output"];
};

export type GiveawayFormat = "KINDLE" | "PRINT";

export type GiveawayGenre = {
  __typename?: "GiveawayGenre";
  name: Scalars["String"]["output"];
};

export type GiveawayMetadata = {
  __typename?: "GiveawayMetadata";
  countries: Array<Country>;
  endDate: Scalars["String"]["output"];
  listingUser?: Maybe<User>;
  releaseDate?: Maybe<Scalars["String"]["output"]>;
  startDate: Scalars["String"]["output"];
};

export type GiveawaySortOption = "ENDING_SOON" | "FEATURED" | "MOST_REQUESTED" | "RECENTLY_LISTED";

export type GiveawaysConnection = Connection & {
  __typename?: "GiveawaysConnection";
  edges?: Maybe<Array<Maybe<GiveawaysEdge>>>;
  errors?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type GiveawaysEdge = Edge & {
  __typename?: "GiveawaysEdge";
  node: Giveaway;
};

export type HomeWidget = Node & {
  __typename?: "HomeWidget";
  id: Scalars["ID"]["output"];
  metadata?: Maybe<HomeWidgetMetadataMap>;
  overflowUrl?: Maybe<Scalars["String"]["output"]>;
  overflowUrlText?: Maybe<Scalars["String"]["output"]>;
  recommendations?: Maybe<Array<Maybe<Edge>>>;
  reftag?: Maybe<Scalars["String"]["output"]>;
  rerankedScore?: Maybe<Scalars["Float"]["output"]>;
  score?: Maybe<Scalars["Float"]["output"]>;
  strategyId: Scalars["String"]["output"];
  subtitle?: Maybe<Scalars["String"]["output"]>;
  title: Scalars["String"]["output"];
  webUrl?: Maybe<Scalars["String"]["output"]>;
  webUrlText?: Maybe<Scalars["String"]["output"]>;
};

export type HomeWidgetBlogEdge = Edge &
  HomeWidgetItemEdge & {
    __typename?: "HomeWidgetBlogEdge";
    dataType?: Maybe<HomeWidgetDataType>;
    metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
    node: Blog;
    score?: Maybe<Scalars["Float"]["output"]>;
  };

export type HomeWidgetBook = Node & {
  __typename?: "HomeWidgetBook";
  book?: Maybe<Book>;
  id: Scalars["ID"]["output"];
};

export type HomeWidgetBookEdge = Edge &
  HomeWidgetItemEdge & {
    __typename?: "HomeWidgetBookEdge";
    dataType?: Maybe<HomeWidgetDataType>;
    metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
    node: HomeWidgetBook;
    score?: Maybe<Scalars["Float"]["output"]>;
    source?: Maybe<Book>;
  };

export type HomeWidgetDataType = "BLOG" | "BOOK" | "INTERVIEW" | "WORK";

export type HomeWidgetEdge = Edge & {
  __typename?: "HomeWidgetEdge";
  node: HomeWidget;
};

export type HomeWidgetInterviewEdge = Edge &
  HomeWidgetItemEdge & {
    __typename?: "HomeWidgetInterviewEdge";
    dataType?: Maybe<HomeWidgetDataType>;
    metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
    node: Interview;
    score?: Maybe<Scalars["Float"]["output"]>;
  };

export type HomeWidgetItemEdge = {
  dataType?: Maybe<HomeWidgetDataType>;
  metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
  score?: Maybe<Scalars["Float"]["output"]>;
};

export type HomeWidgetItemsConnection = Connection & {
  __typename?: "HomeWidgetItemsConnection";
  apiVersion: Scalars["String"]["output"];
  edges?: Maybe<Array<Maybe<HomeWidgetEdge>>>;
  metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type HomeWidgetMetadataMap = {
  __typename?: "HomeWidgetMetadataMap";
  key?: Maybe<Scalars["String"]["output"]>;
  value?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
};

export type HomeWidgetReviewEdge = Edge &
  HomeWidgetItemEdge & {
    __typename?: "HomeWidgetReviewEdge";
    dataType?: Maybe<HomeWidgetDataType>;
    metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
    node: Review;
    score?: Maybe<Scalars["Float"]["output"]>;
  };

export type HomeWidgetWorkEdge = Edge &
  HomeWidgetItemEdge & {
    __typename?: "HomeWidgetWorkEdge";
    dataType?: Maybe<HomeWidgetDataType>;
    metadata?: Maybe<Array<Maybe<HomeWidgetMetadataMap>>>;
    node: Work;
    score?: Maybe<Scalars["Float"]["output"]>;
  };

export type Interview = Article &
  Node & {
    __typename?: "Interview";
    author?: Maybe<Contributor>;
    body: Scalars["String"]["output"];
    commentsCount?: Maybe<Scalars["Int"]["output"]>;
    createdAt?: Maybe<Scalars["Float"]["output"]>;
    excerpt?: Maybe<Scalars["String"]["output"]>;
    id: Scalars["ID"]["output"];
    imageUrl: Scalars["String"]["output"];
    interviewAt?: Maybe<Scalars["Float"]["output"]>;
    likesCount?: Maybe<Scalars["Int"]["output"]>;
    publishedAt?: Maybe<Scalars["Float"]["output"]>;
    title?: Maybe<Scalars["String"]["output"]>;
    updatedAt?: Maybe<Scalars["Float"]["output"]>;
    webUrl: Scalars["String"]["output"];
    work?: Maybe<Work>;
  };

export type KnhCollection = Node & {
  __typename?: "KNHCollection";
  book?: Maybe<Book>;
  creator?: Maybe<User>;
  id: Scalars["ID"]["output"];
  sharedCount?: Maybe<Scalars["Int"]["output"]>;
  sharedHighlightCount?: Maybe<Scalars["Int"]["output"]>;
  sharedNoteCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type KnhFeatureType = "AUTHOR" | "NOTABLE_READER";

export type KeywordTag = Node & {
  __typename?: "KeywordTag";
  id: Scalars["ID"]["output"];
  name?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type KeywordTagsConnection = Connection & {
  __typename?: "KeywordTagsConnection";
  edges?: Maybe<Array<Maybe<KeywordTagsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type KeywordTagsEdge = Edge & {
  __typename?: "KeywordTagsEdge";
  node: KeywordTag;
};

export type KindleLink = Link & {
  __typename?: "KindleLink";
  ebookPrice?: Maybe<Scalars["String"]["output"]>;
  kuEligible?: Maybe<Scalars["Boolean"]["output"]>;
  name: Scalars["String"]["output"];
  primeEligible?: Maybe<Scalars["Boolean"]["output"]>;
  ref?: Maybe<Scalars["String"]["output"]>;
  url: Scalars["String"]["output"];
};

export type Language = {
  __typename?: "Language";
  isoLanguageCode?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
};

export type LegacyGiveaway = {
  __typename?: "LegacyGiveaway";
  giveaway: Giveaway;
  id: Scalars["ID"]["output"];
};

export type Likable = {
  id: Scalars["ID"]["output"];
  likeCount?: Maybe<Scalars["Int"]["output"]>;
  viewerHasLiked?: Maybe<Scalars["Boolean"]["output"]>;
};

export type LikeUnlikeInput = {
  id: Scalars["ID"]["input"];
};

export type LikeUnlikePayload = {
  __typename?: "LikeUnlikePayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type Link = {
  name: Scalars["String"]["output"];
  ref?: Maybe<Scalars["String"]["output"]>;
  url: Scalars["String"]["output"];
};

export type MarkBookNotInterestedInput = {
  bookId: Scalars["ID"]["input"];
};

export type MarkBookNotInterestedPayload = {
  __typename?: "MarkBookNotInterestedPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type Mutation = {
  __typename?: "Mutation";
  blockUser?: Maybe<BlockUserPayload>;
  createComment?: Maybe<CreateCommentPayload>;
  createFlagging?: Maybe<CreateFlaggingPayload>;
  deleteComment?: Maybe<DeleteCommentPayload>;
  evictCacheEntry?: Maybe<Scalars["String"]["output"]>;
  followContributor?: Maybe<FollowContributorPayload>;
  followUser?: Maybe<FollowUserPayload>;
  friendUser?: Maybe<FriendUserPayload>;
  like?: Maybe<LikeUnlikePayload>;
  markBookNotInterested?: Maybe<MarkBookNotInterestedPayload>;
  optOutAll: OptOutAllPayload;
  rateBook?: Maybe<RateBookPayload>;
  setUserReadingChallenge?: Maybe<SetUserReadingChallengePayload>;
  shelveBook?: Maybe<ShelveBookPayload>;
  tagBook?: Maybe<TagBookPayload>;
  unblockUser?: Maybe<UnblockUserPayload>;
  unfollowContributor?: Maybe<UnfollowContributorPayload>;
  unfollowUser?: Maybe<UnfollowUserPayload>;
  unfriendUser?: Maybe<UnfriendUserPayload>;
  unlike?: Maybe<LikeUnlikePayload>;
  unmarkBookNotInterested?: Maybe<UnmarkBookNotInterestedPayload>;
  unrateBook?: Maybe<UnrateBookPayload>;
  unshelveBook?: Maybe<UnshelveBookPayload>;
  updateUserPreferences: UpdateUserPreferencesPayload;
  updateUserSubscriptions: UpdateUserSubscriptionsPayload;
};

export type MutationBlockUserArgs = {
  input: BlockUserInput;
};

export type MutationCreateCommentArgs = {
  input?: InputMaybe<CreateCommentInput>;
};

export type MutationCreateFlaggingArgs = {
  input: CreateFlaggingInput;
};

export type MutationDeleteCommentArgs = {
  input?: InputMaybe<DeleteCommentInput>;
};

export type MutationEvictCacheEntryArgs = {
  input: EvictCacheEntryInput;
};

export type MutationFollowContributorArgs = {
  input: FollowContributorInput;
};

export type MutationFollowUserArgs = {
  input: FollowUserInput;
};

export type MutationFriendUserArgs = {
  input: FriendUserInput;
};

export type MutationLikeArgs = {
  input: LikeUnlikeInput;
};

export type MutationMarkBookNotInterestedArgs = {
  input: MarkBookNotInterestedInput;
};

export type MutationRateBookArgs = {
  input: RateBookInput;
};

export type MutationSetUserReadingChallengeArgs = {
  input: SetUserReadingChallengeInput;
};

export type MutationShelveBookArgs = {
  input: ShelveBookInput;
};

export type MutationTagBookArgs = {
  input: TagBookInput;
};

export type MutationUnblockUserArgs = {
  input: UnblockUserInput;
};

export type MutationUnfollowContributorArgs = {
  input: UnfollowContributorInput;
};

export type MutationUnfollowUserArgs = {
  input: UnfollowUserInput;
};

export type MutationUnfriendUserArgs = {
  input: UnfriendUserInput;
};

export type MutationUnlikeArgs = {
  input: LikeUnlikeInput;
};

export type MutationUnmarkBookNotInterestedArgs = {
  input: UnmarkBookNotInterestedInput;
};

export type MutationUnrateBookArgs = {
  input: UnrateBookInput;
};

export type MutationUnshelveBookArgs = {
  input: UnshelveBookInput;
};

export type MutationUpdateUserPreferencesArgs = {
  input: Array<UserPreferenceInput>;
};

export type MutationUpdateUserSubscriptionsArgs = {
  input: Array<UserSubscriptionInput>;
};

export type NativeAd = {
  customDescription?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  viewerNotInterested?: Maybe<Scalars["Boolean"]["output"]>;
};

export type NavigationQuickLink = {
  __typename?: "NavigationQuickLink";
  pageType: NavigationQuickLinkPageType;
  webUrl: Scalars["String"]["output"];
};

export type NavigationQuickLinkPageType = "COMMENTS" | "GROUPS" | "MYBOOKS" | "PROFILE";

export type Node = {
  id: Scalars["ID"]["output"];
};

export type Notification = Node & {
  __typename?: "Notification";
  actors?: Maybe<NotificationUserConnection>;
  body?: Maybe<Scalars["String"]["output"]>;
  createdAt: Scalars["String"]["output"];
  directlyAddressed: Scalars["Boolean"]["output"];
  historyMessage?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  moreActors: Scalars["Boolean"]["output"];
  resourceText?: Maybe<Scalars["String"]["output"]>;
  resourceUrl?: Maybe<Scalars["String"]["output"]>;
  subjectUrl?: Maybe<Scalars["String"]["output"]>;
  viewed: Scalars["Boolean"]["output"];
};

export type NotificationUserConnection = Connection & {
  __typename?: "NotificationUserConnection";
  edges?: Maybe<Array<Maybe<NotificationUserEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type NotificationUserEdge = Edge & {
  __typename?: "NotificationUserEdge";
  node: User;
};

export type NotificationsConnection = Connection & {
  __typename?: "NotificationsConnection";
  edges?: Maybe<Array<Maybe<NotificationsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type NotificationsEdge = Edge & {
  __typename?: "NotificationsEdge";
  node: Notification;
};

export type OptOutAllPayload = {
  __typename?: "OptOutAllPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type PageBanner = {
  __typename?: "PageBanner";
  message?: Maybe<Scalars["String"]["output"]>;
  type?: Maybe<Scalars["String"]["output"]>;
};

export type PageInfo = {
  __typename?: "PageInfo";
  hasNextPage?: Maybe<Scalars["Boolean"]["output"]>;
  hasPrevPage?: Maybe<Scalars["Boolean"]["output"]>;
  nextPageToken?: Maybe<Scalars["String"]["output"]>;
  prevPageToken?: Maybe<Scalars["String"]["output"]>;
};

export type PaginationInput = {
  after?: InputMaybe<Scalars["String"]["input"]>;
  before?: InputMaybe<Scalars["String"]["input"]>;
  limit?: InputMaybe<Scalars["Int"]["input"]>;
};

export type Places = {
  __typename?: "Places";
  countryCode?: Maybe<Scalars["String"]["output"]>;
  countryName?: Maybe<Scalars["String"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
  year?: Maybe<Scalars["Int"]["output"]>;
};

export type PositionType = "PAGE" | "PERCENT";

export type Query = {
  __typename?: "Query";
  bookPurchases: BookPurchasesPayload;
  getAdsTargeting?: Maybe<AdsTargeting>;
  getAdspAd?: Maybe<AdspAd>;
  getAdspAdBags?: Maybe<AdspAdBags>;
  getBasicGenres?: Maybe<GenreCollection>;
  getBlockedUsers?: Maybe<BlockedUsersConnection>;
  getBlog?: Maybe<Blog>;
  getBook?: Maybe<Book>;
  getBookByLegacyId?: Maybe<Book>;
  getBookListsOfBook: BookListsConnection;
  getBookListsVotedOnByFriends: UserListVotesConnection;
  getBookListsWithKeywordTag: BookListsConnection;
  getBookPageSponsoredProductAds?: Maybe<BookPageSponsoredProductAds>;
  getChoiceAwardsInstance?: Maybe<ChoiceAwardsInstance>;
  getComments?: Maybe<ResourceCommentsConnection>;
  getCtaBanners?: Maybe<CtaBannersConnection>;
  getEditions?: Maybe<BooksConnection>;
  getFeaturedArticlesByWork?: Maybe<Array<Maybe<FeaturedArticle>>>;
  getFeaturedBookLists: BookListsConnection;
  getFeaturedItems?: Maybe<FeaturedItemsConnection>;
  getFeaturedKNH?: Maybe<FeaturedKnhCollectionConnection>;
  getGenre?: Maybe<Genre>;
  getGiveawayByLegacyId?: Maybe<LegacyGiveaway>;
  getGiveaways?: Maybe<GiveawaysConnection>;
  getHomeWidgets?: Maybe<HomeWidgetItemsConnection>;
  getInterview?: Maybe<Interview>;
  getListMetadata: BookList;
  getNativeAd?: Maybe<NativeAd>;
  getPageBanner?: Maybe<PageBanner>;
  getPopularBookLists: BookListsConnection;
  getRelatedTags?: Maybe<RelatedTagsList>;
  getReview?: Maybe<Review>;
  getReviews?: Maybe<BookReviewsConnection>;
  getRssUrl: RssUrl;
  getSchemaHealth?: Maybe<SchemaHealth>;
  getSearchSuggestions?: Maybe<SearchResultsConnection>;
  getSimilarBooks?: Maybe<SimilarBooksConnection>;
  getSiteHeaderBanner?: Maybe<SiteHeaderBanner>;
  /** @deprecated Use 'getWorkSocialReviews'  */
  getSocialReviewsByBook?: Maybe<BookReviewsConnection>;
  getSocialSignals?: Maybe<Array<Maybe<SocialSignal>>>;
  getTaggedBooks?: Maybe<TaggedBooksConnection>;
  getTopList?: Maybe<TopListConnection>;
  getUser?: Maybe<User>;
  getUserPreferences?: Maybe<Array<UserPreference>>;
  getUserPreferencesAdmin?: Maybe<Array<UserPreference>>;
  getUserSponsoredGiveaways?: Maybe<GiveawaysConnection>;
  getUserSubscriptions?: Maybe<Array<UserSubscription>>;
  getUserSubscriptionsAdmin?: Maybe<Array<UserSubscription>>;
  getViewer?: Maybe<User>;
  getWorkCommunityRatings?: Maybe<CommunityRatingsConnection>;
  getWorkCommunitySignals?: Maybe<Array<Maybe<WorkSocialSignal>>>;
  getWorkQuestions?: Maybe<ResourceQuestionsConnection>;
  getWorkQuotes?: Maybe<ResourceQuotesConnection>;
  getWorkSocialRatings?: Maybe<WorkSocialRatingsConnection>;
  getWorkSocialReviews?: Maybe<WorkSocialReviewsConnection>;
  getWorkSocialShelvings?: Maybe<WorkSocialShelvingsConnection>;
  getWorkSocialSignals?: Maybe<Array<Maybe<WorkSocialSignal>>>;
  getWorkTopics?: Maybe<ResourceTopicsConnection>;
  getWorksByContributor?: Maybe<ContributorWorksConnection>;
  getWorksForSeries?: Maybe<SeriesWorksConnection>;
  searchResults?: Maybe<SearchResultsConnectionV2>;
};

export type QueryBookPurchasesArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
  profileURI: Scalars["ID"]["input"];
};

export type QueryGetAdsTargetingArgs = {
  getAdsTargetingInput?: InputMaybe<GetAdsTargetingInput>;
};

export type QueryGetAdspAdArgs = {
  input: GetAdspAdInput;
};

export type QueryGetAdspAdBagsArgs = {
  input: GetAdspAdBagsInput;
};

export type QueryGetBasicGenresArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetBlockedUsersArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetBlogArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetBookArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetBookByLegacyIdArgs = {
  legacyId: Scalars["Int"]["input"];
};

export type QueryGetBookListsOfBookArgs = {
  id: Scalars["ID"]["input"];
  paginationInput?: InputMaybe<PaginationInput>;
};

export type QueryGetBookListsVotedOnByFriendsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type QueryGetBookListsWithKeywordTagArgs = {
  name: Scalars["String"]["input"];
  paginationInput?: InputMaybe<PaginationInput>;
};

export type QueryGetBookPageSponsoredProductAdsArgs = {
  input: BookPageSponsoredProductAdsInput;
};

export type QueryGetChoiceAwardsInstanceArgs = {
  stageName?: InputMaybe<ChoiceAwardsStageName>;
  year: Scalars["Int"]["input"];
};

export type QueryGetCommentsArgs = {
  filters: CommentFiltersInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetEditionsArgs = {
  id: Scalars["ID"]["input"];
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetFeaturedArticlesByWorkArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetFeaturedBookListsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type QueryGetFeaturedItemsArgs = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
};

export type QueryGetFeaturedKnhArgs = {
  input: FeaturedKnhInput;
};

export type QueryGetGenreArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetGiveawayByLegacyIdArgs = {
  legacyId: Scalars["ID"]["input"];
};

export type QueryGetGiveawaysArgs = {
  getGiveawaysInput?: InputMaybe<GetGiveawaysInput>;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetInterviewArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetListMetadataArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetNativeAdArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetPageBannerArgs = {
  getPageBannerInput: GetPageBannerInput;
};

export type QueryGetPopularBookListsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type QueryGetRelatedTagsArgs = {
  tagName: Scalars["String"]["input"];
};

export type QueryGetReviewArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetReviewsArgs = {
  filters: BookReviewsFilterInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetSearchSuggestionsArgs = {
  query: Scalars["String"]["input"];
};

export type QueryGetSimilarBooksArgs = {
  id: Scalars["ID"]["input"];
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetSocialReviewsByBookArgs = {
  bookId: Scalars["ID"]["input"];
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetSocialSignalsArgs = {
  bookId: Scalars["ID"]["input"];
  shelfStatus: Array<InputMaybe<ShelfStatus>>;
};

export type QueryGetTaggedBooksArgs = {
  pagination?: InputMaybe<PaginationInput>;
  tagName: Scalars["String"]["input"];
};

export type QueryGetTopListArgs = {
  getTopListInput?: InputMaybe<GetTopListInput>;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetUserArgs = {
  pagination?: InputMaybe<PaginationInput>;
  userUri?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryGetUserPreferencesAdminArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetUserSponsoredGiveawaysArgs = {
  legacyUserId?: InputMaybe<Scalars["ID"]["input"]>;
  pagination?: InputMaybe<PaginationInput>;
  userUri?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryGetUserSubscriptionsAdminArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryGetWorkCommunityRatingsArgs = {
  input: WorkCommunityRatingsInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkCommunitySignalsArgs = {
  input: WorkSocialSignalsInput;
};

export type QueryGetWorkQuestionsArgs = {
  discussionInput: DiscussionInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkQuotesArgs = {
  discussionInput: DiscussionInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkSocialRatingsArgs = {
  input: WorkSocialRatingsInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkSocialReviewsArgs = {
  input: WorkSocialReviewsInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkSocialShelvingsArgs = {
  input: WorkSocialShelvingsInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorkSocialSignalsArgs = {
  input: WorkSocialSignalsInput;
};

export type QueryGetWorkTopicsArgs = {
  discussionInput: DiscussionInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorksByContributorArgs = {
  getWorksByContributorInput: GetWorksByContributorInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QueryGetWorksForSeriesArgs = {
  getWorksForSeriesInput: GetWorksForSeriesInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type QuerySearchResultsArgs = {
  input: SearchResultsInput;
  pagination?: InputMaybe<PaginationInput>;
};

export type Question = Node & {
  __typename?: "Question";
  id: Scalars["ID"]["output"];
};

export type Quote = Node & {
  __typename?: "Quote";
  author?: Maybe<Contributor>;
  authorName?: Maybe<Scalars["String"]["output"]>;
  body?: Maybe<Scalars["String"]["output"]>;
  book?: Maybe<Book>;
  id: Scalars["ID"]["output"];
  likesCount?: Maybe<Scalars["Int"]["output"]>;
  viewerHasLiked?: Maybe<Scalars["Boolean"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type RateBookInput = {
  id: Scalars["ID"]["input"];
  preReleaseBookSource?: InputMaybe<Scalars["String"]["input"]>;
  rating: Scalars["Int"]["input"];
};

export type RateBookPayload = {
  __typename?: "RateBookPayload";
  review?: Maybe<Review>;
};

export type RatingsSocialSignal = WorkSocialSignal & {
  __typename?: "RatingsSocialSignal";
  count: Scalars["Int"]["output"];
  edges: Array<Maybe<SocialSignalUserEdge>>;
  rating: Scalars["Int"]["output"];
  userPhrase?: Maybe<Scalars["String"]["output"]>;
};

export type ReadingProgressUpdate = {
  __typename?: "ReadingProgressUpdate";
  currentPosition: Scalars["Int"]["output"];
  finalPosition: Scalars["Int"]["output"];
  positionType: PositionType;
};

export type RelatedTagsList = {
  __typename?: "RelatedTagsList";
  duplicateTags?: Maybe<Array<Maybe<Tag>>>;
  relatedTags?: Maybe<Array<Maybe<Tag>>>;
};

export type ResourceCommentsConnection = Connection & {
  __typename?: "ResourceCommentsConnection";
  edges?: Maybe<Array<Maybe<ResourceCommentsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  viewerCanComment?: Maybe<Scalars["Boolean"]["output"]>;
};

export type ResourceCommentsEdge = Edge & {
  __typename?: "ResourceCommentsEdge";
  node: Comment;
};

export type ResourceQuestionsConnection = Connection & {
  __typename?: "ResourceQuestionsConnection";
  edges?: Maybe<Array<Maybe<ResourceQuestionsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ResourceQuestionsEdge = Edge & {
  __typename?: "ResourceQuestionsEdge";
  node: Question;
};

export type ResourceQuotesConnection = Connection & {
  __typename?: "ResourceQuotesConnection";
  edges?: Maybe<Array<Maybe<ResourceQuotesEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ResourceQuotesEdge = Edge & {
  __typename?: "ResourceQuotesEdge";
  node: Quote;
};

export type ResourceTopicsConnection = Connection & {
  __typename?: "ResourceTopicsConnection";
  edges?: Maybe<Array<Maybe<ResourceTopicsEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ResourceTopicsEdge = Edge & {
  __typename?: "ResourceTopicsEdge";
  node: Topic;
};

export type Review = Commentable &
  Likable &
  Node & {
    __typename?: "Review";
    book: Book;
    commentCount?: Maybe<Scalars["Int"]["output"]>;
    comments?: Maybe<ResourceCommentsConnection>;
    createdAt?: Maybe<Scalars["Float"]["output"]>;
    creator: User;
    id: Scalars["ID"]["output"];
    lastRevisionAt?: Maybe<Scalars["Float"]["output"]>;
    likeCount?: Maybe<Scalars["Int"]["output"]>;
    preReleaseBookSource?: Maybe<Scalars["String"]["output"]>;
    rating?: Maybe<Scalars["Int"]["output"]>;
    recommendFor?: Maybe<Scalars["String"]["output"]>;
    shelving?: Maybe<Shelving>;
    spoilerStatus?: Maybe<Scalars["Boolean"]["output"]>;
    text?: Maybe<Scalars["String"]["output"]>;
    updatedAt?: Maybe<Scalars["Float"]["output"]>;
    viewerHasLiked?: Maybe<Scalars["Boolean"]["output"]>;
  };

export type ReviewCommentsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type ReviewEdge = Edge & {
  __typename?: "ReviewEdge";
  node: Review;
};

export type ReviewFilterResourceType = "BOOK" | "WORK";

export type ReviewSocialSignal = WorkSocialSignal & {
  __typename?: "ReviewSocialSignal";
  count: Scalars["Int"]["output"];
  edges: Array<Maybe<SocialSignalUserEdge>>;
  userPhrase?: Maybe<Scalars["String"]["output"]>;
};

export type RssUrl = {
  __typename?: "RssUrl";
  url: Scalars["String"]["output"];
};

export type SchemaHealth = {
  __typename?: "SchemaHealth";
  adsTargetingServiceDataSource?: Maybe<DataSourceHealth>;
  bagsAdServerDataSource?: Maybe<DataSourceHealth>;
  editorialLambdaDataSource?: Maybe<DataSourceHealth>;
  flaggingLambdaDataSource?: Maybe<DataSourceHealth>;
  goodreadsP13NLambdaDataSource?: Maybe<DataSourceHealth>;
  monolithDataSource?: Maybe<DataSourceHealth>;
  nativeAdsServiceDataSource?: Maybe<DataSourceHealth>;
  notificationServiceDataSource?: Maybe<DataSourceHealth>;
  pubtechAdServerDataSource?: Maybe<DataSourceHealth>;
  reviewsLambdaDataSource?: Maybe<DataSourceHealth>;
  reviewsServiceDataSource?: Maybe<DataSourceHealth>;
  searchServiceDataSource?: Maybe<DataSourceHealth>;
  shelvesLambdaDataSource?: Maybe<DataSourceHealth>;
  socialLambdaDataSource?: Maybe<DataSourceHealth>;
  toplistServiceDataSource?: Maybe<DataSourceHealth>;
};

export type SearchBookEdge = Edge &
  SearchResultEdge & {
    __typename?: "SearchBookEdge";
    node: Book;
    rank?: Maybe<Scalars["Int"]["output"]>;
  };

export type SearchBookEdgeV2 = Edge & {
  __typename?: "SearchBookEdgeV2";
  node: Book;
};

export type SearchBookListEdge = Edge & {
  __typename?: "SearchBookListEdge";
  node: BookList;
};

export type SearchQuoteEdge = Edge & {
  __typename?: "SearchQuoteEdge";
  node: Quote;
};

export type SearchResultEdge = {
  rank?: Maybe<Scalars["Int"]["output"]>;
};

export type SearchResultsConnection = {
  __typename?: "SearchResultsConnection";
  edges?: Maybe<Array<Maybe<SearchResultEdge>>>;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type SearchResultsConnectionV2 = Connection & {
  __typename?: "SearchResultsConnectionV2";
  edges?: Maybe<Array<Maybe<Edge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type SearchResultsInput = {
  query: Scalars["String"]["input"];
  types?: InputMaybe<Array<SearchType>>;
};

export type SearchType = "BOOK" | "BOOK_LIST" | "QUOTE";

export type Series = Node & {
  __typename?: "Series";
  id: Scalars["ID"]["output"];
  title?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type SeriesLink = Link & {
  __typename?: "SeriesLink";
  name: Scalars["String"]["output"];
  ref?: Maybe<Scalars["String"]["output"]>;
  url: Scalars["String"]["output"];
};

export type SeriesWorksConnection = Connection & {
  __typename?: "SeriesWorksConnection";
  edges?: Maybe<Array<Maybe<SeriesWorksEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type SeriesWorksEdge = Edge & {
  __typename?: "SeriesWorksEdge";
  isPrimary?: Maybe<Scalars["Boolean"]["output"]>;
  node: Work;
  seriesPlacement: Scalars["String"]["output"];
};

export type SetUserReadingChallengeInput = {
  customerId?: InputMaybe<Scalars["String"]["input"]>;
  goalValue: Scalars["Int"]["input"];
  goalYear: Scalars["Int"]["input"];
};

export type SetUserReadingChallengePayload = {
  __typename?: "SetUserReadingChallengePayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type Shelf = {
  __typename?: "Shelf";
  actionType?: Maybe<Scalars["String"]["output"]>;
  bookCount?: Maybe<Scalars["Int"]["output"]>;
  createActionType?: Maybe<Scalars["String"]["output"]>;
  default?: Maybe<Scalars["Boolean"]["output"]>;
  deleteActionType?: Maybe<Scalars["String"]["output"]>;
  displayName?: Maybe<Scalars["String"]["output"]>;
  displayNameKey?: Maybe<Scalars["String"]["output"]>;
  editable?: Maybe<Scalars["Boolean"]["output"]>;
  id?: Maybe<Scalars["ID"]["output"]>;
  legacyId?: Maybe<Scalars["Int"]["output"]>;
  name?: Maybe<Scalars["String"]["output"]>;
  recentBooks?: Maybe<BooksConnection>;
  sortOrder?: Maybe<Scalars["Int"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ShelfName = "CURRENTLY_READING" | "OTHER" | "READ" | "TO_READ";

export type ShelfStatus = "ALL" | "CURRENTLY_READING" | "TO_READ";

export type ShelveBookInput = {
  id: Scalars["ID"]["input"];
  shelfName: Scalars["String"]["input"];
};

export type ShelveBookPayload = {
  __typename?: "ShelveBookPayload";
  shelving?: Maybe<Shelving>;
};

export type ShelvesAndTags = {
  __typename?: "ShelvesAndTags";
  shelves?: Maybe<Array<Maybe<Shelf>>>;
  tags?: Maybe<Array<Maybe<Tag>>>;
};

export type Shelving = Node & {
  __typename?: "Shelving";
  book?: Maybe<Book>;
  createdAt?: Maybe<Scalars["Float"]["output"]>;
  creator?: Maybe<User>;
  id: Scalars["ID"]["output"];
  legacyId?: Maybe<Scalars["String"]["output"]>;
  review?: Maybe<Review>;
  shelf?: Maybe<Shelf>;
  taggings?: Maybe<Array<Maybe<Tagging>>>;
  updatedAt?: Maybe<Scalars["Float"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type ShelvingEdge = Edge & {
  __typename?: "ShelvingEdge";
  node: Shelving;
};

export type ShelvingsSocialSignal = WorkSocialSignal & {
  __typename?: "ShelvingsSocialSignal";
  count: Scalars["Int"]["output"];
  displayName?: Maybe<Scalars["String"]["output"]>;
  edges: Array<Maybe<SocialSignalUserEdge>>;
  shelfName: ShelfName;
  shelfPhrase?: Maybe<Scalars["String"]["output"]>;
  sortOrder?: Maybe<Scalars["Int"]["output"]>;
  userPhrase?: Maybe<Scalars["String"]["output"]>;
};

export type SimilarBooksConnection = Connection & {
  __typename?: "SimilarBooksConnection";
  edges?: Maybe<Array<Maybe<SimilarBooksEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
  webUrl: Scalars["String"]["output"];
};

export type SimilarBooksEdge = Edge & {
  __typename?: "SimilarBooksEdge";
  node: Book;
};

export type SiteHeaderBanner = {
  __typename?: "SiteHeaderBanner";
  altText?: Maybe<Scalars["String"]["output"]>;
  clickthroughUrl?: Maybe<Scalars["String"]["output"]>;
  desktop1xPhoto?: Maybe<Scalars["String"]["output"]>;
  desktop2xPhoto?: Maybe<Scalars["String"]["output"]>;
  mobile1xPhoto?: Maybe<Scalars["String"]["output"]>;
  mobile2xPhoto?: Maybe<Scalars["String"]["output"]>;
  siteStripColor?: Maybe<Scalars["String"]["output"]>;
};

export type SocialSignal = {
  __typename?: "SocialSignal";
  count: Scalars["Int"]["output"];
  name: ShelfStatus;
  shelfPhrase?: Maybe<Scalars["String"]["output"]>;
  userPhrase?: Maybe<Scalars["String"]["output"]>;
  users: Array<Maybe<SocialSignalUserEdge>>;
};

export type SocialSignalUserEdge = Edge & {
  __typename?: "SocialSignalUserEdge";
  node: User;
};

export type Tag = {
  __typename?: "Tag";
  bookCount?: Maybe<Scalars["Int"]["output"]>;
  createActionType?: Maybe<Scalars["String"]["output"]>;
  deleteActionType?: Maybe<Scalars["String"]["output"]>;
  displayName?: Maybe<Scalars["String"]["output"]>;
  id?: Maybe<Scalars["ID"]["output"]>;
  legacyId?: Maybe<Scalars["Int"]["output"]>;
  name: Scalars["String"]["output"];
  recentBooks?: Maybe<BooksConnection>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type TagBookInput = {
  id: Scalars["ID"]["input"];
  tagsToApply?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
  tagsToRemove?: InputMaybe<Array<InputMaybe<Scalars["String"]["input"]>>>;
};

export type TagBookPayload = {
  __typename?: "TagBookPayload";
  taggings?: Maybe<Array<Maybe<Tagging>>>;
};

export type TaggedBookEdge = Edge & {
  __typename?: "TaggedBookEdge";
  node: Book;
  reviewCounts?: Maybe<Scalars["Int"]["output"]>;
};

export type TaggedBooksConnection = Connection & {
  __typename?: "TaggedBooksConnection";
  edges?: Maybe<Array<Maybe<TaggedBookEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type Tagging = {
  __typename?: "Tagging";
  id?: Maybe<Scalars["ID"]["output"]>;
  tag?: Maybe<Tag>;
};

export type TextReviewLanguageCount = {
  __typename?: "TextReviewLanguageCount";
  count?: Maybe<Scalars["Int"]["output"]>;
  isoLanguageCode?: Maybe<Scalars["String"]["output"]>;
};

export type TitleRead = {
  __typename?: "TitleRead";
  asin: Scalars["String"]["output"];
  contentType: Scalars["String"]["output"];
  dateRead: Scalars["String"]["output"];
  readEventId: Scalars["String"]["output"];
  sourceOrigin: Scalars["String"]["output"];
};

export type TopListBookEdge = Edge &
  TopListEdge & {
    __typename?: "TopListBookEdge";
    count?: Maybe<Scalars["Int"]["output"]>;
    node: Book;
    rank: Scalars["Int"]["output"];
  };

export type TopListConnection = Connection & {
  __typename?: "TopListConnection";
  edges?: Maybe<Array<Maybe<Edge>>>;
  location: Scalars["String"]["output"];
  name: Scalars["String"]["output"];
  pageInfo: PageInfo;
  period: Scalars["String"]["output"];
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type TopListEdge = {
  count?: Maybe<Scalars["Int"]["output"]>;
  rank: Scalars["Int"]["output"];
};

export type TopListUserEdge = Edge &
  TopListEdge & {
    __typename?: "TopListUserEdge";
    count?: Maybe<Scalars["Int"]["output"]>;
    node: User;
    rank: Scalars["Int"]["output"];
  };

export type TopListWorkEdge = Edge &
  TopListEdge & {
    __typename?: "TopListWorkEdge";
    count?: Maybe<Scalars["Int"]["output"]>;
    node: Work;
    rank: Scalars["Int"]["output"];
  };

export type Topic = Node & {
  __typename?: "Topic";
  id: Scalars["ID"]["output"];
};

export type UnblockUserInput = {
  id: Scalars["ID"]["input"];
};

export type UnblockUserPayload = {
  __typename?: "UnblockUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UnfollowContributorInput = {
  id: Scalars["ID"]["input"];
};

export type UnfollowContributorPayload = {
  __typename?: "UnfollowContributorPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UnfollowUserInput = {
  legacyUserId: Scalars["ID"]["input"];
};

export type UnfollowUserPayload = {
  __typename?: "UnfollowUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UnfriendUserInput = {
  legacyUserId: Scalars["ID"]["input"];
};

export type UnfriendUserPayload = {
  __typename?: "UnfriendUserPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UnmarkBookNotInterestedInput = {
  bookId: Scalars["ID"]["input"];
};

export type UnmarkBookNotInterestedPayload = {
  __typename?: "UnmarkBookNotInterestedPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UnrateBookInput = {
  id: Scalars["ID"]["input"];
};

export type UnrateBookPayload = {
  __typename?: "UnrateBookPayload";
  review?: Maybe<Review>;
};

export type UnshelveBookInput = {
  id: Scalars["ID"]["input"];
};

export type UnshelveBookPayload = {
  __typename?: "UnshelveBookPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UpdateUserPreferencesPayload = {
  __typename?: "UpdateUserPreferencesPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type UpdateUserSubscriptionsPayload = {
  __typename?: "UpdateUserSubscriptionsPayload";
  isSuccessful: Scalars["Boolean"]["output"];
};

export type User = Node & {
  __typename?: "User";
  age?: Maybe<Scalars["Int"]["output"]>;
  contributor?: Maybe<Contributor>;
  currentlyReadingBooks?: Maybe<UserCurrentlyReadingBooksConnection>;
  emailAddress?: Maybe<Scalars["String"]["output"]>;
  favoriteGenres?: Maybe<UserGenresConnection>;
  followersCount?: Maybe<Scalars["Int"]["output"]>;
  friends?: Maybe<FriendsConnection>;
  friendsCount?: Maybe<Scalars["Int"]["output"]>;
  id: Scalars["ID"]["output"];
  imageUrl?: Maybe<Scalars["String"]["output"]>;
  imageUrlSquare?: Maybe<Scalars["String"]["output"]>;
  isAuthor?: Maybe<Scalars["Boolean"]["output"]>;
  legacyId: Scalars["Int"]["output"];
  name?: Maybe<Scalars["String"]["output"]>;
  navigationQuickLinks: Array<NavigationQuickLink>;
  ratingsCount?: Maybe<Scalars["Int"]["output"]>;
  readingChallengeUrl?: Maybe<Scalars["String"]["output"]>;
  reviewsCount?: Maybe<Scalars["Int"]["output"]>;
  shelvesAndTags?: Maybe<ShelvesAndTags>;
  textReviewsCount?: Maybe<Scalars["Int"]["output"]>;
  urcFriendChallengeUrl?: Maybe<Scalars["String"]["output"]>;
  viewable?: Maybe<Scalars["Boolean"]["output"]>;
  viewerFriendRequestsUnreadCount?: Maybe<Scalars["Int"]["output"]>;
  viewerMessagesUnreadCount?: Maybe<Scalars["Int"]["output"]>;
  viewerNotifications?: Maybe<NotificationsConnection>;
  viewerNotificationsUnreadCount?: Maybe<Scalars["Int"]["output"]>;
  viewerRelationshipStatus?: Maybe<ViewerRelationshipStatus>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
  yearReadingChallenge?: Maybe<YearReadingChallenge>;
};

export type UserFriendsArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type UserShelvesAndTagsArgs = {
  includeBooks?: InputMaybe<Scalars["Boolean"]["input"]>;
  maxShelves?: InputMaybe<Scalars["Int"]["input"]>;
  maxTags?: InputMaybe<Scalars["Int"]["input"]>;
};

export type UserUrcFriendChallengeUrlArgs = {
  useViewer?: InputMaybe<Scalars["String"]["input"]>;
  userUri?: InputMaybe<Scalars["ID"]["input"]>;
  year: Scalars["String"]["input"];
};

export type UserViewerNotificationsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type UserYearReadingChallengeArgs = {
  input: YearReadingChallengeInput;
};

export type UserCurrentlyReadingBookEdge = Edge & {
  __typename?: "UserCurrentlyReadingBookEdge";
  node: Book;
  progressUpdate: ReadingProgressUpdate;
};

export type UserCurrentlyReadingBooksConnection = Connection & {
  __typename?: "UserCurrentlyReadingBooksConnection";
  edges?: Maybe<Array<Maybe<UserCurrentlyReadingBookEdge>>>;
  pageInfo: PageInfo;
  totalCount: Scalars["Int"]["output"];
};

export type UserGenreEdge = Edge & {
  __typename?: "UserGenreEdge";
  node: Genre;
};

export type UserGenresConnection = Connection & {
  __typename?: "UserGenresConnection";
  edges?: Maybe<Array<Maybe<UserGenreEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type UserListBookVote = Node & {
  __typename?: "UserListBookVote";
  book: Book;
  id: Scalars["ID"]["output"];
  position: Scalars["Int"]["output"];
};

export type UserListBookVoteEdge = Edge & {
  __typename?: "UserListBookVoteEdge";
  node: UserListBookVote;
};

export type UserListBookVotesConnection = Connection & {
  __typename?: "UserListBookVotesConnection";
  edges?: Maybe<Array<Maybe<UserListBookVoteEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type UserListVote = Node & {
  __typename?: "UserListVote";
  id: Scalars["ID"]["output"];
  legacyId: Scalars["Int"]["output"];
  list: BookList;
  user: User;
  userListBookVotes?: Maybe<UserListBookVotesConnection>;
  userListBookVotesCount: Scalars["Int"]["output"];
};

export type UserListVoteUserListBookVotesArgs = {
  paginationInput?: InputMaybe<PaginationInput>;
};

export type UserListVoteEdge = Edge & {
  __typename?: "UserListVoteEdge";
  node: UserListVote;
};

export type UserListVotesConnection = Connection & {
  __typename?: "UserListVotesConnection";
  edges?: Maybe<Array<Maybe<UserListVoteEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type UserPreference = {
  __typename?: "UserPreference";
  name: Scalars["String"]["output"];
  value: Scalars["String"]["output"];
};

export type UserPreferenceInput = {
  name: Scalars["String"]["input"];
  value: Scalars["String"]["input"];
};

export type UserSubscription = {
  __typename?: "UserSubscription";
  id: Scalars["Int"]["output"];
  name: Scalars["String"]["output"];
  value: Scalars["String"]["output"];
};

export type UserSubscriptionInput = {
  id: Scalars["Int"]["input"];
  value: Scalars["String"]["input"];
};

export type UserTargetingSettings = {
  __typename?: "UserTargetingSettings";
  allowBehavioralTargeting?: Maybe<Scalars["Boolean"]["output"]>;
  allowCCBATargeting?: Maybe<Scalars["Boolean"]["output"]>;
};

export type ViewerRelationshipStatus = {
  __typename?: "ViewerRelationshipStatus";
  isBlockedByViewer?: Maybe<Scalars["Boolean"]["output"]>;
  isFollowing?: Maybe<Scalars["Boolean"]["output"]>;
  isFriend?: Maybe<Scalars["Boolean"]["output"]>;
};

export type Work = Node & {
  __typename?: "Work";
  bestBook: Book;
  choiceAwards?: Maybe<Array<Maybe<Award>>>;
  details?: Maybe<WorkDetails>;
  editions?: Maybe<BooksConnection>;
  featuredKNH?: Maybe<FeaturedKnhCollectionConnection>;
  giveaways?: Maybe<GiveawaysConnection>;
  id: Scalars["ID"]["output"];
  legacyId: Scalars["Int"]["output"];
  questions?: Maybe<ResourceQuestionsConnection>;
  quotes?: Maybe<ResourceQuotesConnection>;
  reviews?: Maybe<BookReviewsConnection>;
  socialSignals?: Maybe<Array<Maybe<WorkSocialSignal>>>;
  stats?: Maybe<BookOrWorkStats>;
  topics?: Maybe<ResourceTopicsConnection>;
  viewerShelvings?: Maybe<Array<Maybe<Shelving>>>;
  viewerShelvingsUrl?: Maybe<Scalars["String"]["output"]>;
};

export type WorkEditionsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type WorkQuestionsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type WorkQuotesArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type WorkReviewsArgs = {
  filters?: InputMaybe<BookReviewsFilterInput>;
  pagination?: InputMaybe<PaginationInput>;
};

export type WorkTopicsArgs = {
  pagination?: InputMaybe<PaginationInput>;
};

export type WorkCommunityRatingsInput = {
  rating: Scalars["Int"]["input"];
  workId: Scalars["ID"]["input"];
};

export type WorkDetails = {
  __typename?: "WorkDetails";
  awardsWon?: Maybe<Array<Maybe<Award>>>;
  /** @deprecated Use `Work.bestBook`. */
  bestBook?: Maybe<Book>;
  booksCount?: Maybe<Scalars["Int"]["output"]>;
  characters?: Maybe<Array<Maybe<Character>>>;
  originalTitle?: Maybe<Scalars["String"]["output"]>;
  places?: Maybe<Array<Maybe<Places>>>;
  publicationTime?: Maybe<Scalars["Float"]["output"]>;
  publishers?: Maybe<Array<Maybe<Scalars["String"]["output"]>>>;
  shelvesUrl?: Maybe<Scalars["String"]["output"]>;
  webUrl?: Maybe<Scalars["String"]["output"]>;
};

export type WorkSocialRatingsConnection = Connection & {
  __typename?: "WorkSocialRatingsConnection";
  edges?: Maybe<Array<Maybe<ShelvingEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type WorkSocialRatingsInput = {
  rating: Scalars["Int"]["input"];
  workId: Scalars["ID"]["input"];
};

export type WorkSocialReviewsConnection = Connection & {
  __typename?: "WorkSocialReviewsConnection";
  edges?: Maybe<Array<Maybe<ReviewEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type WorkSocialReviewsInput = {
  workId: Scalars["ID"]["input"];
};

export type WorkSocialShelvingsConnection = Connection & {
  __typename?: "WorkSocialShelvingsConnection";
  edges?: Maybe<Array<Maybe<ShelvingEdge>>>;
  pageInfo: PageInfo;
  totalCount?: Maybe<Scalars["Int"]["output"]>;
};

export type WorkSocialShelvingsInput = {
  shelfName: ShelfName;
  workId: Scalars["ID"]["input"];
};

export type WorkSocialSignal = {
  count: Scalars["Int"]["output"];
  edges: Array<Maybe<SocialSignalUserEdge>>;
  userPhrase?: Maybe<Scalars["String"]["output"]>;
};

export type WorkSocialSignalsInput = {
  workId: Scalars["ID"]["input"];
};

export type YearReadingChallenge = {
  __typename?: "YearReadingChallenge";
  hasBeenCongratulated?: Maybe<Scalars["Boolean"]["output"]>;
  readingGoal?: Maybe<Scalars["Int"]["output"]>;
  readingProgress?: Maybe<Scalars["Int"]["output"]>;
  sourceOrigin?: Maybe<Scalars["String"]["output"]>;
  titlesRead?: Maybe<Array<Maybe<TitleRead>>>;
  year?: Maybe<Scalars["Int"]["output"]>;
};

export type YearReadingChallengeInput = {
  year: Scalars["Int"]["input"];
};
