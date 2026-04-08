namespace PawsPals.Core.Entities
{
    public class PetProfile
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        //  Link to the Refinery Identity Anchor
        public string RefineryUserId { get; set; } = string.Empty;
        public string OwnerUserName { get; set; } = string.Empty;
        public string PetName { get; set; } = string.Empty;
        public string AnimalType { get; set; } = string.Empty;
        public string Breed { get; set; } = string.Empty;
        public int Age { get; set; }
        public string PetBio { get; set; } = string.Empty;

        /// <summary>
        /// Flags animals with a history of unauthorized sector exits (getting lost).
        /// Triggers high-priority alerts in the LostAndFound sector.
        /// </sector>
        public bool IsFrequentFlyer { get; set; } = false;
        public List<PetProfilePicture> Pictures { get; set; } = [];
    }
}