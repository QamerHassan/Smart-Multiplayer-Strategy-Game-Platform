using System.ComponentModel.DataAnnotations;

namespace GamePlatform.Api.Models;

public class User
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    public string AvatarUrl { get; set; } = "https://api.dicebear.com/7.x/avataaars/svg?seed=default";

    public string Role { get; set; } = "Player"; // Admin, Player

    public int TotalWins { get; set; } = 0;
    public int TotalMatches { get; set; } = 0;
    public int Level { get; set; } = 1;
    public int Experience { get; set; } = 0;
    public int ResearchCredits { get; set; } = 0;


    public int MMR { get; set; } = 1000;
    public string RankTier { get; set; } = "Bronze"; // Bronze, Silver, Gold, Platinum, Diamond
    public string SubscriptionTier { get; set; } = "Basic"; // Basic, Pro, Ultimate

    [MaxLength(200)]
    public string Bio { get; set; } = "Standard issue commander profile.";
    
    public string? TwitterHandle { get; set; }
    public string? DiscordId { get; set; }

    public Guid? AllianceId { get; set; }
    public Alliance? Alliance { get; set; }
    public string AllianceRole { get; set; } = "None"; // Leader, Officer, Member, None


    public ICollection<UserAchievement> UserAchievements { get; set; } = new List<UserAchievement>();
    public ICollection<UserTechnology> UserTechnologies { get; set; } = new List<UserTechnology>();
    public ICollection<UserCosmetic> UserCosmetics { get; set; } = new List<UserCosmetic>();


    public string RecentlyPlayedGames { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
