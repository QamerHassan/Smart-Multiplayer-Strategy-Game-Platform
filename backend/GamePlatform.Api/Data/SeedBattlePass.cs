using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Data;

public static class SeedBattlePass
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        if (await context.BattlePassTiers.AnyAsync()) return;

        var initialTiers = new List<BattlePassTier>
        {
            new BattlePassTier { Id = Guid.NewGuid(), Level = 1, RequiredXp = 0, RewardTitle = "Recruit's Emblem", RewardIcon = "Star", RewardCredits = 50, IsPremium = false },
            new BattlePassTier { Id = Guid.NewGuid(), Level = 2, RequiredXp = 1000, RewardTitle = "Neural Overload", RewardIcon = "Zap", RewardCredits = 100, IsPremium = false },
            new BattlePassTier { Id = Guid.NewGuid(), Level = 3, RequiredXp = 2000, RewardTitle = "Aegis Core", RewardIcon = "Shield", RewardCredits = 150, IsPremium = true, UnlockableSkinId = "skin_aegis" },
            new BattlePassTier { Id = Guid.NewGuid(), Level = 4, RequiredXp = 3000, RewardTitle = "Precision Array", RewardIcon = "Target", RewardCredits = 200, IsPremium = false },
            new BattlePassTier { Id = Guid.NewGuid(), Level = 5, RequiredXp = 4000, RewardTitle = "Stellar Crown", RewardIcon = "Crown", RewardCredits = 500, IsPremium = true, UnlockableSkinId = "skin_crown" }
        };

        await context.BattlePassTiers.AddRangeAsync(initialTiers);
        await context.SaveChangesAsync();
    }
}
