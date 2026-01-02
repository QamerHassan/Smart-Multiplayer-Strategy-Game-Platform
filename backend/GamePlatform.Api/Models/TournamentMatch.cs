using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public class TournamentMatch
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid TournamentId { get; set; }

    [ForeignKey("TournamentId")]
    public Tournament? Tournament { get; set; }

    public Guid? GameMatchId { get; set; }

    [ForeignKey("GameMatchId")]
    public GameMatch? GameMatch { get; set; }

    [Required]
    public int RoundNumber { get; set; } // 1 = Round of 16, 2 = Quarterfinals, etc.

    [Required]
    public int MatchOrder { get; set; } // Position in the bracket tree

    public bool IsLosers { get; set; } = false; // For double elimination

    public Guid? Player1Id { get; set; }

    [ForeignKey("Player1Id")]
    public User? Player1 { get; set; }

    public Guid? Player2Id { get; set; }

    [ForeignKey("Player2Id")]
    public User? Player2 { get; set; }

    public Guid? WinnerId { get; set; }

    [ForeignKey("WinnerId")]
    public User? Winner { get; set; }

    public bool IsCompleted { get; set; } = false;

    public DateTime? ScheduledTime { get; set; }
    public DateTime? CompletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
