export interface Comment {
  id: string;
  text: string;
  timestamp: string;
  author: {
    name: string;
    profileImage: string;
    title: string;
    connectionDegree: string;
    isPremium: boolean;
  };
  likes: number;
  replies: Comment[];
}

export interface LinkedInProfile {
  name: string;
  title: string;
  profileImage: string;
  profileUrl: string;
  isPremium: boolean;
  connection: string;
  website?: {
    text: string;
    url: string;
  };
  timestamp: string;
}

export interface LinkedInPost {
  profile: LinkedInProfile;
  content: {
    text: string;
    hashtags: string[];
  };
  comments: Comment[];
  images?: string[];
}
