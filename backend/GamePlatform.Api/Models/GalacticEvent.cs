using System;

namespace GamePlatform.Api.Models
{
    public class GalacticEvent
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Type { get; set; } = "Info"; // "Success", "Warning", "Danger", "Info"
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
    }
}
