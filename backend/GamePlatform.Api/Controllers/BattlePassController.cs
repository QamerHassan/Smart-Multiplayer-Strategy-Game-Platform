using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using GamePlatform.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Controllers;

[Authorize]
[ApiController]
[Route("api/battle-pass")]
public class BattlePassController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly BattlePassService _bpService;

    public BattlePassController(ApplicationDbContext context, BattlePassService bpService)
    {
        _context = context;
        _bpService = bpService;
    }

    [HttpGet("tiers")]
    public async Task<IActionResult> GetTiers()
    {
        var tiers = await _bpService.GetSeasonTiers();
        return Ok(tiers);
    }

    [HttpGet("progress")]
    public async Task<IActionResult> GetProgress()
    {
        var username = User.Identity?.Name;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();

        return Ok(new
        {
            user.Level,
            user.Experience,
            NextLevelXp = (user.Level * 1000),
            CurrentLevelProgress = user.Experience % 1000
        });
    }
}
