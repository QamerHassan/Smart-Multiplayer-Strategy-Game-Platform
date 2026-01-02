using GamePlatform.Api.Models;

namespace GamePlatform.Api.Data;

public static class SeedTournaments
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        if (context.Tournaments.Any()) return;

        var tournament = new Tournament
        {
            Id = Guid.NewGuid(),
            Name = "Nebula Clash Alpha",
            Description = "The first major tournament of the season. 16 Commanders will battle for galactic supremacy.",
            Type = TournamentType.SingleElimination,
            Status = TournamentStatus.Registration,
            RegistrationStartDate = DateTime.UtcNow,
            RegistrationEndDate = DateTime.UtcNow.AddDays(7),
            TournamentStartDate = DateTime.UtcNow.AddDays(8),
            MaxParticipants = 16,
            MinMMR = 0,
            EntryFee = 500,
            PrizePool = 5000,
            CreatedAt = DateTime.UtcNow
        };

        var tournament2 = new Tournament
        {
            Id = Guid.NewGuid(),
            Name = "Sector 7 Blitz",
            Description = "Fast-paced tournament for mid-tier commanders.",
            Type = TournamentType.SingleElimination,
            Status = TournamentStatus.Registration,
            RegistrationStartDate = DateTime.UtcNow,
            RegistrationEndDate = DateTime.UtcNow.AddDays(2),
            TournamentStartDate = DateTime.UtcNow.AddDays(3),
            MaxParticipants = 8,
            MinMMR = 1200,
            EntryFee = 1000,
            PrizePool = 15000,
            CreatedAt = DateTime.UtcNow
        };

        context.Tournaments.AddRange(tournament, tournament2);
        await context.SaveChangesAsync();
    }
}
