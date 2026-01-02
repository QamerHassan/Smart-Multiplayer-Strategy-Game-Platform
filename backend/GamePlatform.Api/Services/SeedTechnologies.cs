using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Services;

public static class SeedTechnologies
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        if (await context.Technologies.AnyAsync()) return;

        var techs = new List<Technology>
        {
            new Technology { Id = Guid.NewGuid(), Name = "Kinetic Capacitors", Description = "Permanently increases starting fleet strength by 10%.", Cost = 500, EffectType = "StrengthBoost", EffectValue = 0.1, IconUrl = "zap" },
            new Technology { Id = Guid.NewGuid(), Name = "Warp Core Tuning", Description = "Permanently increases fleet travel speed by 15%.", Cost = 800, EffectType = "SpeedBoost", EffectValue = 0.15, IconUrl = "fast-forward" },
            new Technology { Id = Guid.NewGuid(), Name = "Bio-Lattice Growth", Description = "Nodes generate strength 10% faster.", Cost = 1200, EffectType = "GrowthBoost", EffectValue = 0.1, IconUrl = "trending-up" },
            new Technology { Id = Guid.NewGuid(), Name = "Neural Overclock", Description = "Reduces ability cooldowns by 20%.", Cost = 2000, EffectType = "CooldownReduction", EffectValue = 0.2, IconUrl = "cpu" }
        };

        context.Technologies.AddRange(techs);
        await context.SaveChangesAsync();
    }
}
