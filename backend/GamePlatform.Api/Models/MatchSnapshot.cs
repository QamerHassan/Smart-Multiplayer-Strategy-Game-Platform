using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace GamePlatform.Api.Models
{
    public class MatchSnapshot
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        public Guid MatchId { get; set; }

        [Required]
        public int Tick { get; set; }

        [Required]
        [Column(TypeName = "jsonb")]
        public string StateJson { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
