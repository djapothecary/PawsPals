using System.ComponentModel.DataAnnotations;

namespace PawsPals.Core.Configurations
{
    public class YelpOptions
    {
        public const string SectionName = "Yelp";

        [Required(ErrorMessage = "Yelp ApiKey is required.")]
        public string ApiKey { get; set; } = string.Empty;

        [Required]
        public string BaseUrl { get; set; } = "https://api.yelp.com/v3/";

        public string? ClientId { get; set; }
    }
}