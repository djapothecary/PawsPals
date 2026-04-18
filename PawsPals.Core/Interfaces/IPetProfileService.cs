using PawsPals.Core.DTOs;
using Refinery.Core.Records;

namespace PawsPals.Core.Interfaces
{
    public interface IPetProfileService
    {
        Task<PetProfileDto?> GetPetProfileByRefineryUserId(string refineryUserId);
        Task<PetProfileDto?> GetPetProfileByRefineryUserName(string refineryUserName);
        Task<bool> UpdatePetProfileAsync(string refineryUserId, PetProfileUpdateRequest petUpdateRequest);
    }
}