using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public enum RewardTier
{
    Bronze,
    Silver,
    Gold,
    Platinum,
    Diamond
}

public class SeasonReward
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid SeasonId { get; set; }

    [ForeignKey("SeasonId")]
    public Season? Season { get; set; }

    [Required]
    public RewardTier Tier { get; set; }

    [Required]
    public int MinMMR { get; set; } // Minimum MMR to qualify for this tier

    [Required]
    public int MaxMMR { get; set; } // Maximum MMR for this tier (or int.MaxValue for top tier)

    public int ResearchCredits { get; set; } = 0;

    [MaxLength(100)]
    public string Title { get; set; } = string.Empty; // e.g., "Diamond Tactician S1"

    [MaxLength(100)]
    public string BadgeUrl { get; set; } = string.Empty;

    // Exclusive tech blueprints for this tier (JSON array of tech IDs)
    public string ExclusiveTechIds { get; set; } = "[]";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
