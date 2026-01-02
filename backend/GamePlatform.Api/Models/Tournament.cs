using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models;

public enum TournamentType
{
    SingleElimination,
    DoubleElimination,
    Swiss
}

public enum TournamentStatus
{
    Registration,
    InProgress,
    Completed,
    Cancelled
}

public class Tournament
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;

    [Required]
    public TournamentType Type { get; set; } = TournamentType.SingleElimination;

    [Required]
    public TournamentStatus Status { get; set; } = TournamentStatus.Registration;

    [Required]
    public DateTime RegistrationStartDate { get; set; }

    [Required]
    public DateTime RegistrationEndDate { get; set; }

    public DateTime? TournamentStartDate { get; set; }
    public DateTime? TournamentEndDate { get; set; }

    [Required]
    public int MaxParticipants { get; set; } = 16;

    public int MinMMR { get; set; } = 1200; // Minimum MMR to enter

    public int EntryFee { get; set; } = 0; // Research Credits

    public int PrizePool { get; set; } = 0; // Research Credits

    // Winner rewards
    public string ExclusiveTechIds { get; set; } = "[]"; // JSON array of tech IDs

    public Guid? WinnerId { get; set; }

    [ForeignKey("WinnerId")]
    public User? Winner { get; set; }

    // Navigation properties
    public ICollection<TournamentParticipant> Participants { get; set; } = new List<TournamentParticipant>();
    public ICollection<TournamentMatch> Matches { get; set; } = new List<TournamentMatch>();

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
