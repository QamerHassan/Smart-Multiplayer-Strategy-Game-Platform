using GamePlatform.Api.Data;
using GamePlatform.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace GamePlatform.Api.Data;

public static class SeedAchievements
{
    public static async Task SeedAsync(ApplicationDbContext context)
    {
        if (await context.Achievements.AnyAsync()) return;

        var initialAchievements = new List<Achievement>
        {
            new Achievement 
            { 
                Id = Guid.NewGuid(), 
                Name = "First Blood", 
                Description = "Complete your first holographic battle simulation.", 
                IconUrl = "https://api.dicebear.com/7.x/icons/svg?seed=first-blood&backgroundColor=ef4444"
            },
            new Achievement 
            { 
                Id = Guid.NewGuid(), 
                Name = "Commander-in-Chief", 
                Description = "Achieve 10 victories in ranked play.", 
                IconUrl = "https://api.dicebear.com/7.x/icons/svg?seed=commander&backgroundColor=3b82f6"
            },
            new Achievement 
            { 
                Id = Guid.NewGuid(), 
                Name = "AI Crusher", 
                Description = "Defeat the AI Commander in a practice match.", 
                IconUrl = "https://api.dicebear.com/7.x/icons/svg?seed=ai&backgroundColor=a855f7"
            },
            new Achievement 
            { 
                Id = Guid.NewGuid(), 
                Name = "Founder", 
                Description = "Joined during the initial Phase 12 deployment.", 
                IconUrl = "https://api.dicebear.com/7.x/icons/svg?seed=founder&backgroundColor=eab308"
            }
        };

        await context.Achievements.AddRangeAsync(initialAchievements);
        await context.SaveChangesAsync();
    }
}
