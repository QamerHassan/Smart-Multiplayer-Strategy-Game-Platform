using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public class TournamentParticipant
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid TournamentId { get; set; }

    [ForeignKey("TournamentId")]
    public Tournament? Tournament { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }

    public int Seed { get; set; } = 0; // Seeding position based on MMR

    public int CurrentRound { get; set; } = 0;

    public bool IsEliminated { get; set; } = false;

    public bool IsInLosers { get; set; } = false; // For double elimination

    public int Wins { get; set; } = 0;
    public int Losses { get; set; } = 0;

    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;
}
