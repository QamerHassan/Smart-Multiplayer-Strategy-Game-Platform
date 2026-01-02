using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models
{
    public class UserTechnology
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid UserId { get; set; }

        [ForeignKey("UserId")]
        public User? User { get; set; }

        [Required]
        public Guid TechnologyId { get; set; }

        [ForeignKey("TechnologyId")]
        public Technology? Technology { get; set; }

        public DateTime UnlockedAt { get; set; } = DateTime.UtcNow;
    }
}
