using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace GamePlatform.Api.Controllers;

[ApiController]
[Route("api/tech")]
[Authorize]
public class TechController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TechController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetTechnologies()
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        
        var technologies = await _context.Technologies.ToListAsync();
        var unlockedTechIds = await _context.UserTechnologies
            .Where(ut => ut.UserId == userId)
            .Select(ut => ut.TechnologyId)
            .ToListAsync();

        var result = technologies.Select(t => new
        {
            t.Id,
            t.Name,
            t.Description,
            t.Cost,
            t.EffectType,
            t.EffectValue,
            t.IconUrl,
            IsUnlocked = unlockedTechIds.Contains(t.Id)
        });

        return Ok(result);
    }

    [HttpPost("unlock/{id}")]
    public async Task<IActionResult> UnlockTechnology(Guid id)
    {
        var userId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value!);
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return NotFound("User not found.");

        var tech = await _context.Technologies.FindAsync(id);
        if (tech == null) return NotFound("Technology not found.");

        var alreadyUnlocked = await _context.UserTechnologies
            .AnyAsync(ut => ut.UserId == userId && ut.TechnologyId == id);
            
        if (alreadyUnlocked) return BadRequest("Technology already unlocked.");

        if (user.ResearchCredits < tech.Cost)
            return BadRequest($"Insufficient Research Credits. Required: {tech.Cost}, Available: {user.ResearchCredits}");

        user.ResearchCredits -= tech.Cost;
        
        var userTech = new UserTechnology
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            TechnologyId = id,
            UnlockedAt = DateTime.UtcNow
        };

        _context.UserTechnologies.Add(userTech);
        await _context.SaveChangesAsync();

        return Ok(new { message = $"Technology '{tech.Name}' successfully synthesized.", creditsRemaining = user.ResearchCredits });
    }

    [HttpPost("seed")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> SeedTechnologies()


    {
        if (await _context.Technologies.AnyAsync()) return BadRequest("Technologies already seeded.");

        var techs = new List<Technology>
        {
            new Technology { Id = Guid.NewGuid(), Name = "Kinetic Capacitors", Description = "Permanently increases starting fleet strength by 10%.", Cost = 500, EffectType = "StrengthBoost", EffectValue = 0.1, IconUrl = "zap" },
            new Technology { Id = Guid.NewGuid(), Name = "Warp Core Tuning", Description = "Permanently increases fleet travel speed by 15%.", Cost = 800, EffectType = "SpeedBoost", EffectValue = 0.15, IconUrl = "fast-forward" },
            new Technology { Id = Guid.NewGuid(), Name = "Bio-Lattice Growth", Description = "Nodes generate strength 10% faster.", Cost = 1200, EffectType = "GrowthBoost", EffectValue = 0.1, IconUrl = "trending-up" },
            new Technology { Id = Guid.NewGuid(), Name = "Neural Overclock", Description = "Reduces ability cooldowns by 20%.", Cost = 2000, EffectType = "CooldownReduction", EffectValue = 0.2, IconUrl = "cpu" }
        };

        _context.Technologies.AddRange(techs);
        await _context.SaveChangesAsync();
        return Ok("Technologies seeded successfully.");
    }
}
