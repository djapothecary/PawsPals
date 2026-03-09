using System.ComponentModel.DataAnnotations;

namespace PawsPals.Core.Configurations
{
    public class GeoapifyOptions
    {
        public const string SectionName = "GeoApify";

        [Required(ErrorMessage = "Geoapify ApiKey is required.")]
        public string ApiKey { get; set; } = string.Empty;

        [Required]
        [Url]
        public string BaseUrl { get; set; } = "";

        public string? ClientId { get; set; }
    }
}