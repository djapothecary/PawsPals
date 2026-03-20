using PawsPals.Core.Enums;
using Refinery.Core.Entities;

namespace PawsPals.Core.Entities
{
    public class PawsLocation : Location
    {
        public PawsLocationType Category { get; set; }
        public bool IsOffLeash { get; set; }
        public string? ContactPhone { get; set; }
    }
}