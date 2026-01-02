using System;

namespace GamePlatform.Api.Models
{
    public class GlobalMessage
    {
        public Guid Id { get; set; }
        public string Sender { get; set; } = string.Empty;
        public string SenderAvatar { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Channel { get; set; } = string.Empty; // "Global" or "Team:[TeamName]"

        public DateTime Timestamp { get; set; }
    }
}
