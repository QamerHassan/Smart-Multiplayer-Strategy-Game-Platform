using System.Security.Claims;
using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/alliances")]
[Authorize]
public class AlliancesController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AlliancesController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpPost("create")]
    public async Task<IActionResult> CreateAlliance([FromBody] CreateAllianceDto dto)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.FindAsync(userId);

        if (user == null || user.AllianceId != null)
            return BadRequest("User already in an alliance or not found.");

        var alliance = new Alliance
        {
            Id = Guid.NewGuid(),
            Name = dto.Name,
            Tag = dto.Tag,
            Description = dto.Description,
            LeaderId = userId
        };

        user.AllianceId = alliance.Id;
        user.AllianceRole = "Leader";

        _context.Alliances.Add(alliance);
        await _context.SaveChangesAsync();

        return Ok(alliance);
    }

    [HttpGet]
    public async Task<IActionResult> GetAlliances()
    {
        var alliances = await _context.Alliances
            .OrderByDescending(a => a.TotalMMR)
            .Take(50)
            .ToListAsync();
        return Ok(alliances);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetAlliance(Guid id)
    {
        var alliance = await _context.Alliances
            .Include(a => a.Members)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (alliance == null) return NotFound();

        return Ok(alliance);
    }

    [HttpPost("{id}/join")]
    public async Task<IActionResult> JoinAlliance(Guid id)
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.FindAsync(userId);
        var alliance = await _context.Alliances.FindAsync(id);

        if (user == null || alliance == null) return NotFound();
        if (user.AllianceId != null) return BadRequest("Already in an alliance.");

        user.AllianceId = id;
        user.AllianceRole = "Member";
        
        alliance.TotalMMR += user.MMR;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Joined alliance successfully." });
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMyAlliance()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users
            .Include(u => u.Alliance)
            .ThenInclude(a => a!.Members)
            .FirstOrDefaultAsync(u => u.Id == userId);

        if (user?.Alliance == null) return NotFound("Not in an alliance.");

        return Ok(new
        {
            user.Alliance.Id,
            user.Alliance.Name,
            user.Alliance.Tag,
            user.Alliance.Description,
            user.Alliance.EmblemUrl,
            user.Alliance.LeaderId,
            user.Alliance.TotalMMR,
            user.Alliance.Level,
            user.AllianceRole,
            Members = user.Alliance.Members.Select(m => new
            {
                m.Id,
                m.Username,
                m.AvatarUrl,
                m.Level,
                m.MMR,
                m.AllianceRole
            })
        });
    }

    [HttpPost("leave")]
    public async Task<IActionResult> LeaveAlliance()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.Include(u => u.Alliance).FirstOrDefaultAsync(u => u.Id == userId);

        if (user == null || user.AllianceId == null) return BadRequest("Not in an alliance.");
        if (user.AllianceRole == "Leader") return BadRequest("Leaders cannot leave. Dissolve or promote another first.");

        var alliance = user.Alliance!;
        alliance.TotalMMR -= user.MMR;
        user.AllianceId = null;
        user.AllianceRole = null;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Alliance link severed." });
    }

    [HttpPost("{id}/kick/{targetUserId}")]
    public async Task<IActionResult> KickMember(Guid id, Guid targetUserId)
    {
        var leaderId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var alliance = await _context.Alliances.Include(a => a.Members).FirstOrDefaultAsync(a => a.Id == id);

        if (alliance == null || alliance.LeaderId != leaderId) return Unauthorized("Only leaders can purge units.");

        var target = await _context.Users.FindAsync(targetUserId);
        if (target == null || target.AllianceId != id) return NotFound("Unit not found in alliance.");
        if (target.Id == leaderId) return BadRequest("Cannot purge yourself.");

        alliance.TotalMMR -= target.MMR;
        target.AllianceId = null;
        target.AllianceRole = null;

        await _context.SaveChangesAsync();
        return Ok(new { message = $"Unit {target.Username} purged from the collective." });
    }
}

public class CreateAllianceDto
{
    public string Name { get; set; } = string.Empty;
    public string Tag { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}
