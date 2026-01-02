using System.ComponentModel.DataAnnotations;

namespace GamePlatform.Api.Models;

public class Season
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Theme { get; set; } = string.Empty; // e.g., "Nebula Conquest", "Stellar Dominion"

    [Required]
    public DateTime StartDate { get; set; }

    public DateTime? EndDate { get; set; }

    [Required]
    public int DurationDays { get; set; } = 30;

    public bool IsActive { get; set; } = true;

    public int MinMMRForRewards { get; set; } = 1000; // Minimum MMR to qualify for any rewards

    // Navigation properties
    public ICollection<SeasonReward> Rewards { get; set; } = new List<SeasonReward>();
    public ICollection<UserSeasonStats> UserStats { get; set; } = new List<UserSeasonStats>();
    public ICollection<GameMatch> Matches { get; set; } = new List<GameMatch>();
}
