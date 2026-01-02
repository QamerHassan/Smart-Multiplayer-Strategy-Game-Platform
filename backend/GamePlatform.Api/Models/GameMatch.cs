using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace GamePlatform.Api.Models;

public class GameMatch
{
    [Key]
    public Guid Id { get; set; }

    public DateTime StartTime { get; set; } = DateTime.UtcNow;
    public DateTime? EndTime { get; set; }
    public Guid? SeasonId { get; set; }
    public string Status { get; set; } = "In Progress"; // In Progress, Completed, Aborted

    public Guid? WinnerId { get; set; }
    public User? Winner { get; set; }

    public List<MatchPlayer> Players { get; set; } = new();
    
    // Store JSON summary of the match for AI analysis
    public string? MatchSummaryJson { get; set; }
}

public class MatchPlayer
{
    [Key]
    public Guid Id { get; set; }

    public Guid MatchId { get; set; }
    
    [JsonIgnore]
    public GameMatch Match { get; set; } = null!;

    public Guid UserId { get; set; }
    
    [JsonIgnore]
    public User User { get; set; } = null!;

    public int Score { get; set; }
    public string Team { get; set; } = string.Empty;
}

