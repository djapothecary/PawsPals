using PawsPals.Core.Entities;

namespace PawsPals.Core.Interfaces
{
    public interface IPetProfileRepository
    {
        Task<PetProfile?> GetPetProfileByRefineryUserIdAsync(string refineryUserId);
        Task UpdatePetProfileAysnc(PetProfile petProfile);
        Task SaveChangesAsync();
    }
}