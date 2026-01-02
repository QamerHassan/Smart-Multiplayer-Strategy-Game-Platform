export interface User {
    id: string;
    username: string;
    avatarUrl: string;
}

export interface Season {
    id: string;
    name: string;
    theme: string;
    startDate: string;
    endDate?: string;
    isActive: boolean;
    durationDays: number;
    minMMRForRewards: number;
    rewards: SeasonReward[];
}

export interface SeasonReward {
    id: string;
    name: string;
    tier: string; // Bronze, Silver, Gold, Platinum, Diamond
    minRank: number;
    type: string; // Title, Badge, Currency
    value: string;
}

export interface LeaderboardEntry {
    userId: string;
    username: string;
    avatarUrl: string;
    finalMMR: number;
    totalWins: number;
    totalMatches: number;
    rewardTier: string;
    winRate: number;
}

export interface Tournament {
    id: string;
    name: string;
    description: string;
    type: 'SingleElimination' | 'DoubleElimination' | 'RoundRobin';
    status: 'Registration' | 'InProgress' | 'Completed' | 'Cancelled';
    registrationStartDate: string;
    registrationEndDate: string;
    tournamentStartDate: string;
    maxParticipants: number;
    minMMR: number;
    prizePool: number;
    participants?: TournamentParticipant[];
    matches?: TournamentMatch[];
}

export interface TournamentParticipant {
    id: string;
    userId: string;
    user?: User;
    registeredAt: string;
    eliminated: boolean;
    finalRank?: number;
}

export interface TournamentMatch {
    id: string;
    tournamentId: string;
    roundNumber: number;
    matchOrder: number;
    player1Id?: string;
    player1?: User;
    player2Id?: string;
    player2?: User;
    winnerId?: string;
    status: 'Scheduled' | 'InProgress' | 'Completed';
    startTime?: string;
    endTime?: string;
    scorePlayer1: number;
    scorePlayer2: number;
}
