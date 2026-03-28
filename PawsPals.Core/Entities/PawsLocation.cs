using PawsPals.Core.Enums;

namespace PawsPals.Core.Entities
{
    public class PawsLocation
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public PawsLocationType Category { get; set; }
        public bool IsOffLeash { get; set; }
        public string? ContactPhone { get; set; }
    }
}