namespace PawsPals.Core.DTOs
{
    //  this will be PawsPals specific user profile update information
    public class PetProfileDto
    {
        public bool IsNew { get; set; }
        //  Pet information
        public string OwnerUserName { get; set; } = string.Empty;
        public string PetName { get; set; } = string.Empty;
        public string AnimalType { get; set; } = string.Empty;
        public string Breed { get; set; } = string.Empty;
        public string Age { get; set; } = string.Empty;
        public string PetBio { get; set; } = string.Empty;
        public string PetProfileImageBase64 { get; set; } = string.Empty;
        public string PetImageMimeType { get; set; } = string.Empty;
        public string SafetyStatus { get; set; } = "Pending"; // Changed to string or Enum for safe JSON serialization
    }
}