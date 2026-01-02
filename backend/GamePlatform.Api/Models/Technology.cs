using System;
using System.ComponentModel.DataAnnotations;

namespace GamePlatform.Api.Models
{
    public class Technology
    {
        [Key]
        public Guid Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        public string Description { get; set; } = string.Empty;

        [Required]
        public int Cost { get; set; } // RP or Credits

        [Required]
        [MaxLength(50)]
        public string EffectType { get; set; } = string.Empty; // "StrengthBoost", "SpeedBoost", "GrowthBoost"

        [Required]
        public double EffectValue { get; set; } // e.g., 0.1 for 10% boost

        public string IconUrl { get; set; } = string.Empty;
    }
}
