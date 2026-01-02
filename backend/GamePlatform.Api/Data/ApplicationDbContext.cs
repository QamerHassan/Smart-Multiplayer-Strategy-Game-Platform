using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users { get; set; }
    public DbSet<GameMatch> Matches { get; set; }
    public DbSet<MatchPlayer> MatchPlayers { get; set; }
    public DbSet<ChatMessage> ChatMessages { get; set; }
    public DbSet<Map> Maps { get; set; }
    public DbSet<Season> Seasons { get; set; }
    public DbSet<GlobalMessage> GlobalMessages { get; set; }
    public DbSet<Achievement> Achievements { get; set; }
    public DbSet<UserAchievement> UserAchievements { get; set; }
    public DbSet<GalacticEvent> GalacticEvents { get; set; }
    public DbSet<Alliance> Alliances { get; set; }
    public DbSet<MatchSnapshot> MatchSnapshots { get; set; }
    public DbSet<Technology> Technologies { get; set; }
    public DbSet<UserTechnology> UserTechnologies { get; set; }
    public DbSet<Friendship> Friendships { get; set; }
    public DbSet<SeasonReward> SeasonRewards { get; set; }
    public DbSet<UserSeasonStats> UserSeasonStats { get; set; }
    public DbSet<UserCosmetic> UserCosmetics { get; set; }
    public DbSet<Tournament> Tournaments { get; set; }
    public DbSet<TournamentParticipant> TournamentParticipants { get; set; }
    public DbSet<TournamentMatch> TournamentMatches { get; set; }
    public DbSet<BattlePassTier> BattlePassTiers { get; set; }




    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<UserAchievement>()
            .HasOne(ua => ua.User)
            .WithMany(u => u.UserAchievements)
            .HasForeignKey(ua => ua.UserId);

        modelBuilder.Entity<UserAchievement>()
            .HasOne(ua => ua.Achievement)
            .WithMany()
            .HasForeignKey(ua => ua.AchievementId);

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Username)
            .IsUnique();

        modelBuilder.Entity<User>()
            .HasIndex(u => u.Email)
            .IsUnique();

        modelBuilder.Entity<MatchPlayer>()
            .HasOne(mp => mp.Match)
            .WithMany(m => m.Players)
            .HasForeignKey(mp => mp.MatchId);

        modelBuilder.Entity<MatchPlayer>()
            .HasOne(mp => mp.User)
            .WithMany()
            .HasForeignKey(mp => mp.UserId);

        modelBuilder.Entity<User>()
            .HasOne(u => u.Alliance)
            .WithMany(a => a.Members)
            .HasForeignKey(u => u.AllianceId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<MatchSnapshot>()
            .HasIndex(ms => new { ms.MatchId, ms.Tick });

        modelBuilder.Entity<Friendship>()
            .HasIndex(f => new { f.RequesterId, f.ReceiverId })
            .IsUnique();

        modelBuilder.Entity<Friendship>()
            .HasOne(f => f.Requester)
            .WithMany()
            .HasForeignKey(f => f.RequesterId)
            .OnDelete(DeleteBehavior.Restrict);

        modelBuilder.Entity<Friendship>()
            .HasOne(f => f.Receiver)
            .WithMany()
            .HasForeignKey(f => f.ReceiverId)
            .OnDelete(DeleteBehavior.Restrict);

        // Season relationships
        modelBuilder.Entity<UserSeasonStats>()
            .HasIndex(uss => new { uss.UserId, uss.SeasonId })
            .IsUnique();

        modelBuilder.Entity<UserSeasonStats>()
            .HasOne(uss => uss.User)
            .WithMany()
            .HasForeignKey(uss => uss.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        modelBuilder.Entity<UserSeasonStats>()
            .HasOne(uss => uss.Season)
            .WithMany(s => s.UserStats)
            .HasForeignKey(uss => uss.SeasonId)
            .OnDelete(DeleteBehavior.Cascade);
    }



}
