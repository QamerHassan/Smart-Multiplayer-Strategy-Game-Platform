using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public class UserSeasonStats
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }

    [Required]
    public Guid SeasonId { get; set; }

    [ForeignKey("SeasonId")]
    public Season? Season { get; set; }

    public int StartingMMR { get; set; } = 1000;
    public int PeakMMR { get; set; } = 1000;
    public int FinalMMR { get; set; } = 1000;

    public int TotalWins { get; set; } = 0;
    public int TotalMatches { get; set; } = 0;

    public int FinalRank { get; set; } = 0; // Final leaderboard position

    public RewardTier? RewardTier { get; set; } // Tier earned at season end

    public bool RewardsDistributed { get; set; } = false;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}
