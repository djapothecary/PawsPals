using NetTopologySuite.Geometries;
using PawsPals.Core.Enums;
using Location = Refinery.Core.Entities.Location;

namespace PawsPals.Core.Entities
{
    public class LostAndFoundReport : Location
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        //  Link to the Paws Dossier
        //  ARCHITECT'S NOTE:   making this nullable to allow for "stray" or "Good samaritan" reporting
        public string? PetProfileId { get; set; } = string.Empty;
        public PetProfile? Pet { get; set; }

        //  ARCHITECT'S NOTE:   making this nullable to allow for "stray" or "Good samaritan" reporting
        //  "Guest" or "Anonymous" sightings
        public string? ReporterUserId { get; set; }

        // Telemetry Data
        public Point? LastSeenLocation { get; set; }
        public DateTime TimeLastSeen { get; set; } = DateTime.UtcNow;

        // Dynamic Logic: How long has the subject been 'off-grid'?
        public int DaysMissing => (DateTime.UtcNow - TimeLastSeen).Days;

        public string? EmergencyContact { get; set; }

        /// <summary>
        /// Behavioral telemetry: "shy", "skittish", "don't chase".
        /// Crucial for safe recovery by other Officers.
        /// </summary>
        public string SpecialInstructions { get; set; } = string.Empty;

        public ReportStatus Status { get; set; } = ReportStatus.Active;

        // Recovery Handshake
        public Point? RecoveryLocation { get; set; }
        public string? RecoveredByUserId { get; set; } // Link to the RefineryUser who found them

    }
}