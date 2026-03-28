using NetTopologySuite.Geometries;

namespace PawsPals.Core.Entities
{
    public class HydrantMark
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();
        public string PetProfileId { get; set; } = string.Empty;

        //  The physical location of the 'Mark'
        public Point? Coordinates { get; set; } = null;
        public DateTime TimeStamp { get; set; } = DateTime.UtcNow;

        //  Navigation
        public PetProfile? Pet { get; set; }
    }
}