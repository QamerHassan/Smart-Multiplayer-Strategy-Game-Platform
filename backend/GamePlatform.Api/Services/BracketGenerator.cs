using GamePlatform.Api.Models;

namespace GamePlatform.Api.Services;

public class BracketGenerator
{
    public List<TournamentMatch> GenerateSingleElimination(Tournament tournament, List<TournamentParticipant> participants)
    {
        var matches = new List<TournamentMatch>();
        
        // 1. Seed participants by MMR
        var seededParticipants = participants.OrderByDescending(p => p.User?.MMR ?? 1000).ToList();
        for (int i = 0; i < seededParticipants.Count; i++)
        {
            seededParticipants[i].Seed = i + 1;
        }

        int participantCount = seededParticipants.Count;
        int nextPowerOfTwo = (int)Math.Pow(2, Math.Ceiling(Math.Log2(participantCount)));
        int byes = nextPowerOfTwo - participantCount;
        int rounds = (int)Math.Log2(nextPowerOfTwo);

        // 2. Generate First Round Matches
        // Traditional seeding: 1 vs N, 2 vs N-1, etc.
        // For brackets, we usually want: 1 vs 8, 4 vs 5, 2 vs 7, 3 vs 6 (for 8 players)
        
        // Simple simplified generation for MVP:
        // Just pair them linearly for now or use a proper pairing algorithm.
        // Let's use a standard pairing approach:
        
        var firstRoundPairs = GeneratePairings(seededParticipants, nextPowerOfTwo);

        int matchIndex = 0;
        foreach (var pair in firstRoundPairs)
        {
            var p1 = pair.high;
            var p2 = pair.low;

            var match = new TournamentMatch
            {
                Id = Guid.NewGuid(),
                TournamentId = tournament.Id,
                RoundNumber = 1,
                MatchOrder = matchIndex++,
                Player1Id = p1?.UserId,
                Player2Id = p2?.UserId,
                ScheduledTime = tournament.TournamentStartDate?.AddMinutes(matchIndex * 15),
                IsCompleted = false
            };

            // Handle Byes automatically
            if (p2 == null && p1 != null)
            {
                match.Player2Id = null; // Bye
                match.WinnerId = p1.UserId;
                match.IsCompleted = true;
                match.CompletedAt = DateTime.UtcNow;
            }

            matches.Add(match);
        }

        // Generate placeholders for subsequent rounds
        int currentRoundMatchCount = nextPowerOfTwo / 4; // Start from R2
        
        for (int r = 2; r <= rounds; r++)
        {
            for (int i = 0; i < currentRoundMatchCount; i++)
            {
                var match = new TournamentMatch
                {
                    Id = Guid.NewGuid(),
                    TournamentId = tournament.Id,
                    RoundNumber = r,
                    MatchOrder = i,
                    ScheduledTime = tournament.TournamentStartDate?.AddHours(r - 1),
                    IsCompleted = false
                };
                matches.Add(match);
            }
            currentRoundMatchCount /= 2;
        }

        // Advance bye winners to R2
        var r1Matches = matches.Where(m => m.RoundNumber == 1).OrderBy(m => m.MatchOrder).ToList();
        var r2Matches = matches.Where(m => m.RoundNumber == 2).OrderBy(m => m.MatchOrder).ToList();

        foreach (var m1 in r1Matches.Where(m => m.IsCompleted && m.WinnerId != null))
        {
            var targetM2 = r2Matches.FirstOrDefault(m => m.MatchOrder == m1.MatchOrder / 2);
            if (targetM2 != null)
            {
                if (m1.MatchOrder % 2 == 0) targetM2.Player1Id = m1.WinnerId;
                else targetM2.Player2Id = m1.WinnerId;
            }
        }

        return matches;
    }

    public void AdvanceWinner(TournamentMatch completedMatch, List<TournamentMatch> allTournamentMatches)
    {
        if (completedMatch.WinnerId == null) return;

        var nextRound = completedMatch.RoundNumber + 1;
        var nextMatchOrder = completedMatch.MatchOrder / 2;

        var nextMatch = allTournamentMatches.FirstOrDefault(m => 
            m.RoundNumber == nextRound && 
            m.MatchOrder == nextMatchOrder);

        if (nextMatch != null)
        {
            if (completedMatch.MatchOrder % 2 == 0)
                nextMatch.Player1Id = completedMatch.WinnerId;
            else
                nextMatch.Player2Id = completedMatch.WinnerId;
        }
    }

    private List<(TournamentParticipant? high, TournamentParticipant? low)> GeneratePairings(List<TournamentParticipant> participants, int size)
    {
        // Simple top-bottom pairing for now
        // 1 vs 16, 2 vs 15...
        // Needs proper bracket ordering (1 vs 16, 8 vs 9) to ensure top seeds don't meet early
        
        // For MVP, just pairing standard seeded list
        var pairs = new List<(TournamentParticipant?, TournamentParticipant?)>();
        
        // Pad list with nulls for byes
        var padded = new List<TournamentParticipant?>(participants);
        while (padded.Count < size) padded.Add(null);

        // Recursive or simple layout?
        // Let's stick to standard bracket logic:
        // Round 1 pairings:
        // Match 1: Seed 1 vs Seed N
        // Match 2: Seed N/2+1 vs Seed N/2
        // Actually, let's just do sequential filling for simplicity in MVP
        // Pushing 1 vs N, 2 vs N-1...
        
        int n = size;
        for (int i = 0; i < n / 2; i++)
        {
            pairs.Add((padded[i], padded[n - 1 - i]));
        }

        return pairs;
    }
}
