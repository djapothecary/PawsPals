namespace PawsPals.Core.DTOs
{
    //  this will be PawsPals specific user profile update information
    public class UserPetProfileUpdateDTO
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public DateTime DateOfBirth { get; set; }
        public string ZipCode { get; set; } = string.Empty;
        public string Bio { get; set; } = string.Empty;
        public string? ProfileImageBase64 { get; set; }
        public string? ImageMimeType { get; set; }

        //  Pet information
        public string OwnerUserName { get; set; } = string.Empty;
        public string PetName { get; set; } = string.Empty;
        public string AnimalType { get; set; } = string.Empty;
        public string Breed { get; set; } = string.Empty;
        public string Age { get; set; } = string.Empty;
        public string PetBio { get; set; } = string.Empty;
        public string PetProfileImageBase64 { get; set; } = string.Empty;
        public string PetImageMimeType { get; set; } = string.Empty;

    }
}