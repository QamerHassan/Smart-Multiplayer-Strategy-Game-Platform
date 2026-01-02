using System.ComponentModel.DataAnnotations;

namespace GamePlatform.Api.Models;

public class BattlePassTier
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public int Level { get; set; }

    [Required]
    public int RequiredXp { get; set; }

    [MaxLength(100)]
    public string RewardTitle { get; set; } = string.Empty;

    [MaxLength(100)]
    public string RewardIcon { get; set; } = string.Empty; // e.g., "Zap", "Shield", etc.

    public int RewardCredits { get; set; } = 0;

    public bool IsPremium { get; set; } = false;

    public string? UnlockableSkinId { get; set; } // ID of a cosmetic item
}
