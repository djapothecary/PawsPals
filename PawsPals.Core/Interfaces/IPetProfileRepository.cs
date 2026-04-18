using PawsPals.Core.Entities;

namespace PawsPals.Core.Interfaces
{
    public interface IPetProfileRepository
    {
        Task<PetProfile?> GetPetProfileByRefineryUserIdAsync(string refineryUserId);
        Task UpdatePetProfileAsync(PetProfile petProfile);
        Task SaveChangesAsync();
    }
}