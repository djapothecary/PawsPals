using PawsPals.Core.DTOs;
using Refinery.Core.Records;

namespace PawsPals.Core.Interfaces
{
    public interface IPetProfileService
    {
        Task<PetProfileDto?> GetPetProfileByRefineryUserId(string refineryUserId, string ownerUserName);
        Task<bool> UpdatePetProfileAsync(string refineryUserId, string ownerUserName, UserProfileUpdateRequest profileUpdateRequest);
    }
}