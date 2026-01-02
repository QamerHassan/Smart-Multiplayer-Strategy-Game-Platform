using System;
using System.Text.Json.Serialization;

namespace GamePlatform.Api.Models
{
    public class UserAchievement
    {
        public Guid Id { get; set; }
        public Guid UserId { get; set; }
        
        [JsonIgnore]
        public User User { get; set; } = null!;
        public Guid AchievementId { get; set; }

        public Achievement Achievement { get; set; } = null!;
        public DateTime UnlockedAt { get; set; } = DateTime.UtcNow;
    }
}
