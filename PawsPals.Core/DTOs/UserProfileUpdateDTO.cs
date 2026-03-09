using Refinery.Core.DTOs;

namespace PawsPals.Core.DTOs
{
    //  this will be PawsPals specific user profile update information
    public class UserProfileUpdate : BaseProfileUpdateDto
    {
        public BaseUserProfileUpdate? UserProfileUpdate { get; set; }
    }
}