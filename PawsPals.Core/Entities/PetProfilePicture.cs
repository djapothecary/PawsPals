using Refinery.Core.Entities;
using Refinery.Core.Enums;

namespace PawsPals.Core.Entities
{
    public class PetProfilePicture
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string UserProfileId { get; set; } = string.Empty;
        public string PetProfileId { get; set; } = string.Empty;
        public UserProfile? UserProfile { get; set; }
        public PetProfile? PetProfile { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public string? ImageBase64 { get; set; }
        public string? ImageMimeType { get; set; }
        public byte[]? PictureBytes { get; set; }
        public string? Description { get; set; }
        public SafeContentStatus SafetyStatus { get; set; } = SafeContentStatus.Pending;
        public bool Approved { get; set; }
        public string DisapprovalReason { get; set; } = string.Empty;
    }
}