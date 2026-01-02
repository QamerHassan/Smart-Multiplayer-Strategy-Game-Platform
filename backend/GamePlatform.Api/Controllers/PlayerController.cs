using GamePlatform.Api.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/player")]
[Authorize]
public class PlayerController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PlayerController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var user = await _context.Users.FindAsync(userId);

        if (user == null)
            return NotFound();

        return Ok(new
        {
            user.Username,
            user.TotalWins,
            user.TotalMatches,
            user.Level,
            user.Experience
        });
    }

    [HttpGet("matches")]
    public async Task<IActionResult> GetMatches()
    {
        var userId = Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        var matches = await _context.MatchPlayers
            .Where(mp => mp.UserId == userId)
            .Include(mp => mp.Match)
            .Select(mp => new
            {
                mp.Match.Id,
                mp.Match.StartTime,
                mp.Match.EndTime,
                mp.Match.Status,
                mp.Match.WinnerId
            })
            .OrderByDescending(m => m.StartTime)
            .Take(20)
            .ToListAsync();

        return Ok(matches);
    }
}
