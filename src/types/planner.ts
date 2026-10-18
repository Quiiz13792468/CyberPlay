export interface Game {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
  /** 프로필 사진 공개 URL. 없으면 이름 첫 글자를 보여준다 */
  avatar_url?: string | null;
}

export interface Group {
  id: string;
  name: string;
  invite_code: string;
  /** 홈 목록에서만 채워진다 */
  memberCount?: number;
}

export interface GameEvent {
  id: string;
  member_id: string;
  game_id: string;
  /** 'YYYY-MM-DD' */
  date: string;
  /** 'HH:MM:SS' — null이면 종일 가능 */
  start_time: string | null;
  end_time: string | null;
  member: Member;
  game: Game;
}

/** 홈 통합 달력용. 내가 올린 일정 하나와 그 일정이 속한 모임 */
export interface MyEvent {
  id: string;
  group_id: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
  game: Game;
}

export interface EventInput {
  group_id: string;
  member_id: string;
  game_id: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
}

export interface ChatMessage {
  id: string;
  member_id: string;
  name: string;
  avatar_url: string | null;
  body: string;
  image_url: string | null;
  /** ISO 시각 */
  created_at: string;
}
