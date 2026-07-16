export interface Game {
  id: string;
  name: string;
  color: string;
}

export interface Member {
  id: string;
  name: string;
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

export interface EventInput {
  member_id: string;
  game_id: string;
  date: string;
  start_time: string | null;
  end_time: string | null;
}
