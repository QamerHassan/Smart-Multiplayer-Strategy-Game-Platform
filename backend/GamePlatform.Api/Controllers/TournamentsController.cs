using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using GamePlatform.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace GamePlatform.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/tournaments")]
public class TournamentsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly BracketGenerator _bracketGenerator;

    public TournamentsController(ApplicationDbContext context, BracketGenerator bracketGenerator)
    {
        _context = context;
        _bracketGenerator = bracketGenerator;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<object>>> GetTournaments()
    {
        var tournaments = await _context.Tournaments
            .OrderByDescending(t => t.RegistrationStartDate)
            .Select(t => new
            {
                t.Id,
                t.Name,
                t.Description,
                t.Type,
                t.Status,
                t.RegistrationStartDate,
                t.RegistrationEndDate,
                t.TournamentStartDate,
                t.MaxParticipants,
                ParticipantCount = t.Participants.Count,
                t.EntryFee,
                t.PrizePool,
                WinnerName = t.Winner != null ? t.Winner.Username : null
            })
            .ToListAsync();

        return Ok(tournaments);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetTournament(Guid id)
    {
        var tournament = await _context.Tournaments
            .Include(t => t.Winner)
            .Include(t => t.Participants)
                .ThenInclude(p => p.User)
            .Include(t => t.Matches)
                .ThenInclude(m => m.Player1)
            .Include(t => t.Matches)
                .ThenInclude(m => m.Player2)
            .Include(t => t.Matches)
                .ThenInclude(m => m.Winner)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tournament == null) return NotFound();

        return Ok(new
        {
            tournament.Id,
            tournament.Name,
            tournament.Description,
            tournament.Type,
            tournament.Status,
            tournament.RegistrationStartDate,
            tournament.RegistrationEndDate,
            tournament.TournamentStartDate,
            tournament.MaxParticipants,
            tournament.EntryFee,
            tournament.PrizePool,
            tournament.ExclusiveTechIds,
            Winner = tournament.Winner != null ? new { tournament.Winner.Id, tournament.Winner.Username, tournament.Winner.AvatarUrl } : null,
            Participants = tournament.Participants.Select(p => new
            {
                p.Id,
                p.UserId,
                Username = p.User?.Username,
                AvatarUrl = p.User?.AvatarUrl,
                p.Seed,
                p.IsEliminated
            }),
            Matches = tournament.Matches.OrderBy(m => m.RoundNumber).ThenBy(m => m.MatchOrder).Select(m => new
            {
                m.Id,
                m.RoundNumber,
                m.MatchOrder,
                m.IsCompleted,
                m.ScheduledTime,
                Player1 = m.Player1 != null ? new { m.Player1.Id, m.Player1.Username, m.Player1.AvatarUrl } : null,
                Player2 = m.Player2 != null ? new { m.Player2.Id, m.Player2.Username, m.Player2.AvatarUrl } : null,
                Winner = m.Winner != null ? new { m.Winner.Id, m.Winner.Username } : null,
                m.GameMatchId
            })
        });
    }

    [HttpPost("{id}/register")]
    public async Task<IActionResult> Register(Guid id)
    {
        var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdString, out var userId)) return Unauthorized();

        var tournament = await _context.Tournaments
            .Include(t => t.Participants)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tournament == null) return NotFound();
        if (tournament.Status != TournamentStatus.Registration) return BadRequest("Registration is not open.");
        if (DateTime.UtcNow > tournament.RegistrationEndDate) return BadRequest("Registration has ended.");
        if (tournament.Participants.Count >= tournament.MaxParticipants) return BadRequest("Tournament is full.");
        if (tournament.Participants.Any(p => p.UserId == userId)) return BadRequest("Already registered.");

        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound();

        if (user.MMR < tournament.MinMMR) return BadRequest($"Minimum MMR requirement not met ({tournament.MinMMR}).");
        
        // Potential check for EntryFee if credits are implemented
        
        var participant = new TournamentParticipant
        {
            Id = Guid.NewGuid(),
            TournamentId = id,
            UserId = userId,
            RegisteredAt = DateTime.UtcNow
        };

        _context.TournamentParticipants.Add(participant);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Registration successful." });
    }

    [HttpPost("{id}/start")]
    public async Task<IActionResult> StartTournament(Guid id)
    {
        var tournament = await _context.Tournaments
            .Include(t => t.Participants)
                .ThenInclude(p => p.User)
            .FirstOrDefaultAsync(t => t.Id == id);

        if (tournament == null) return NotFound();
        if (tournament.Status != TournamentStatus.Registration) return BadRequest("Tournament already started or completed.");
        if (tournament.Participants.Count < 2) return BadRequest("Not enough participants to start.");

        tournament.Status = TournamentStatus.InProgress;
        tournament.TournamentStartDate = DateTime.UtcNow;

        var matches = _bracketGenerator.GenerateSingleElimination(tournament, tournament.Participants.ToList());
        
        _context.TournamentMatches.AddRange(matches);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Tournament started and bracket generated.", matchCount = matches.Count });
    }

    [HttpPost("create")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateTournament([FromBody] CreateTournamentDto dto)
    {
        var tournament = new Tournament
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Description = dto.Description,
            Type = dto.Type,
            Status = TournamentStatus.Registration,
            RegistrationStartDate = DateTime.UtcNow,
            RegistrationEndDate = DateTime.UtcNow.AddDays(dto.RegistrationDays),
            TournamentStartDate = DateTime.UtcNow.AddDays(dto.RegistrationDays + 1),
            MaxParticipants = dto.MaxParticipants,
            MinMMR = dto.MinMMR,
            PrizePool = dto.PrizePool
        };

        _context.Tournaments.Add(tournament);
        await _context.SaveChangesAsync();
        return Ok(tournament);
    }
}

public class CreateTournamentDto
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public TournamentType Type { get; set; } = TournamentType.SingleElimination;
    public int RegistrationDays { get; set; } = 3;
    public int MaxParticipants { get; set; } = 16;
    public int MinMMR { get; set; } = 1000;
    public int PrizePool { get; set; } = 1000;
}
