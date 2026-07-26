export interface UserProfile {
  id: string;
  name: string;
  avatar_url?: string;
  background: string;
  role: string;
  experience_level: string;
  skills: string[];
  keywords: string[];
  interests: string[];
  preferred_communication_style: string;
  goals: string;
  current_projects: string[];
  learning_objectives: string[];
  created_at: string;
  updated_at: string;
}
