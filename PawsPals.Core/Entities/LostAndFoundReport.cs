using System.Drawing;

namespace PawsPals.Core.Entities
{
    public class LostAndFoundReport : Location
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string PetProfileId { get; set; } = string.Empty;
        public PetProfile? Pet { get; set; }
        public PetProfilePicture? PetProfilePicture { get; set; }
        public Point LastSeenAt { get; set; } = null;
        public DateTime TimeLastSeen { get; set; } = DateTime.UtcNow.Now;
        public string DaysMissing { get; set; } = string.Empty;
        public string? EmergencyContact { get; set; }

        //  Special instructions like, "shy", "skittish", don't chase"
        public string SpecialInstructions { get; set; }
        public Point RecoveredAt { get; set; } = null;
        public string RecoveredBy { get; set; } = string.Empty;
    }
}