using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Services;

public class BattlePassService
{
    private readonly ApplicationDbContext _context;

    public BattlePassService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AwardMatchXp(Guid userId, int xpAmount)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return;

        user.Experience += xpAmount;

        // Simple level logic: Level = Experience / 1000 + 1 (can be made more complex)
        var newLevel = (user.Experience / 1000) + 1;
        if (newLevel > user.Level)
        {
            user.Level = newLevel;
            // Check for Tier rewards if level increased
            await CheckForTierRewards(user);
        }

        await _context.SaveChangesAsync();
    }

    private async Task CheckForTierRewards(User user)
    {
        // Find tiers reached but not necessarily processed
        var tiers = await _context.BattlePassTiers
            .Where(t => t.Level <= user.Level)
            .OrderBy(t => t.Level)
            .ToListAsync();

        foreach (var tier in tiers)
        {
            // In a real app, track which tiers were actually claimed
            // For now, we simulate rewards on level up
            user.ResearchCredits += tier.RewardCredits;
        }
    }

    public async Task<List<BattlePassTier>> GetSeasonTiers()
    {
        return await _context.BattlePassTiers
            .OrderBy(t => t.Level)
            .ToListAsync();
    }
}
